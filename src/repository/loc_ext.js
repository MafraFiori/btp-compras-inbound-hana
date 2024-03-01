const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class LocExtRepository {

    listAll = async (ParamWerks) => {
        return await _listAll(ParamWerks)
    }

}

module.exports = new LocExtRepository()

/**
 * Funções Privadas
 */

async function _listAll(ParamWerks) {
    const conditionalWerks = _prepareSQLWhereFromArrayObjectToString(ParamWerks)
    const service = await cds.connect.to('db')
    const { LOC_EXT } = service.entities

    try {
        const cqlSelect = cds.parse.cql(
            `SELECT
                mandt,
                locno,
                lifnr,
                nodetype
                FROM ${LOC_EXT.name} 
                WHERE ${conditionalWerks}`
        )

        return await service.run(cqlSelect);

    } catch (err) {
        // Erro New Relic
        logger.error(`Erro ao buscar a tabela LOC_EXT no banco de dados: ${err.message}`)
    }

}

function _prepareSQLWhereFromArrayObjectToString(LocExt) {
    let whereClause = ''
    for (let i = 0; i < LocExt.length; i++) {
        whereClause += ` (locno = '${LocExt[i].low}' ) `
        if (i < LocExt.length - 1) {
            whereClause += ' OR '
        }
    }
    return whereClause
}