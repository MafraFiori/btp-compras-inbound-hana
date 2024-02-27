const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class MarcRepository {

    constructor() {
    }

    listAll = async (t_saida) => {
        return await _listAll(t_saida)
    }

}

module.exports = new MarcRepository()

/**
 * Funções Privadas
 */

async function _listAll(t_saida) {

    const service = await cds.connect.to('db')
    const { MARC } = service.entities
    const conditionalMarc =  _prepareSQLWhereFromArrayObjectToString(t_saida)

    try {
        const cqlSelect = cds.parse.cql(
            `SELECT
                mandt,
                matnr,
                werks,
                sobsl
                FROM ${MARC.name}
                WHERE ${conditionalMarc}`
          )

          return await service.run(cqlSelect);

    } catch (err) {
        // Erro New Relic
        logger.error(`Erro ao buscar a tabela MARC no banco de dados: ${err.message}`)
    }
}

function _prepareSQLWhereFromArrayObjectToString(t_saida) {
    let whereClause = ''
    for (let i = 0; i < t_saida.length; i++) {
      whereClause += ` (matnr = '${t_saida[i].matnr}' AND werks = '${t_saida[i].werks}') `
      if (i < t_saida.length - 1) {
        whereClause += ' OR '
      }
    }
    return whereClause
  }