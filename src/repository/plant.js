const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} Plant
 * @property {String} werks
 * @property {String} fabkl
 */

/**
 * Repository for managing Plant data.
 */
class PlantRepository {

    constructor() {
    }

    listAll = async (listLifnr) => {
        return await _listAll(listLifnr)
    }

}

module.exports = new PlantRepository()

/**
 * Funções Privadas
 */

async function _listAll(listLifnr) {
    const service = await cds.connect.to('db')
    const { T001W } = service.entities
    const conditionalLifnr =  _prepareSQLWhereFromArrayObjectToString(listLifnr)

    try {
        const cqlSelect = cds.parse.cql(
            `SELECT
                mandt,
                werks,
                fabkl,
                ekorg,
                lifnr
                FROM ${T001W.name} 
                WHERE mandt = '${ApplicationEnvironment.MandanteSAP}'
                  AND ${conditionalLifnr}`
          )

          return await service.run(cqlSelect);

    } catch (err) {
        // Erro New Relic
        logger.error(`Erro ao buscar a tabela T001W no banco de dados: ${err.message}`)
    }
}

function _prepareSQLWhereFromArrayObjectToString(listLifnr) {
    let whereClause = ''
    for (let i = 0; i < listLifnr.length; i++) {
      whereClause += ` (lifnr = '${listLifnr[i]}' ) `
      if (i < listLifnr.length - 1) {
        whereClause += ' OR '
      }
    }
    return whereClause
  }