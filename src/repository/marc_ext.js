const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class MarcExtRepository {

  constructor() {
  }

  listAll = async (LocExt,ParamMatnr) => {
    return await _listAll(LocExt,ParamMatnr)
  }

}

module.exports = new MarcExtRepository()

/**
 * Funções Privadas
 */

async function _listAll(LocExt,ParamMatnr) {

  const service = await cds.connect.to('db')
  const { MARC_EXT, MARA_EXT } = service.entities
  const conditionalMarcExt = _prepareSQLWhereFromArrayObjectToString(LocExt)

  if (ParamMatnr[0].low !== '') {
    try {
      const cqlSelect = cds.parse.cql(
        `SELECT
                a.mandt,
                a.matnr,
                a.locno,
                a.loctype,
                b.meins
                FROM ${MARC_EXT.name} AS a 
                INNER JOIN ${MARA_EXT.name} AS b
                  ON a.matnr = b.matnr
                  AND a.mandt = b.mandt
                WHERE a.matnr = '${ApplicationEnvironment.gsMatnr}'
                  AND ${conditionalMarcExt} 
                  AND a.loctype = 'P'`
      )

      return await service.run(cqlSelect);

    } catch (err) {
      // Erro New Relic
      logger.error(`Erro ao buscar a tabela MARC_EXT no banco de dados: ${err.message}`)
    }

  } else {

    try {
      const cqlSelect = cds.parse.cql(
        `SELECT
                a.mandt,
                a.matnr,
                a.locno,
                a.loctype,
                b.meins
                FROM ${MARC_EXT.name} AS a 
                INNER JOIN ${MARA_EXT.name} AS b
                  ON a.matnr = b.matnr
                  AND a.mandt = b.mandt
                WHERE ${conditionalMarcExt} 
                  AND a.loctype = 'P'`
      )

      return await service.run(cqlSelect);

    } catch (err) {
      // Erro New Relic
      logger.error(`Erro ao buscar a tabela MARC_EXT no banco de dados: ${err.message}`)
    }
  }
}

function _prepareSQLWhereFromArrayObjectToString(LocExt) {
  let whereClause = ''
  for (let i = 0; i < LocExt.length; i++) {
    whereClause += ` (a.locno = '${LocExt[i].locno}' ) `
    if (i < LocExt.length - 1) {
      whereClause += ' OR '
    }
    return whereClause
  }
}