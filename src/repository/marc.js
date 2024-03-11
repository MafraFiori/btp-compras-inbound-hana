const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class MarcRepository {

    constructor() {
    }

    listAll = async (matnr, werks) => {
        return await _listAll(matnr, werks)
    }

}

module.exports = new MarcRepository()

/**
 * Funções Privadas
 */

async function _listAll(matnr, werks) {
    const service = await cds.connect.to('db')
    const { MARC } = service.entities

    try {
        const cqlSelect = cds.parse.cql(
            `SELECT
                mandt,
                matnr,
                werks,
                sobsl
                FROM ${MARC.name}
                WHERE matnr = '${matnr}'
                  AND werks = '${werks}'`
        )

        return await service.run(cqlSelect);

    } catch (err) {
        // Erro New Relic
        logger.error(`Erro ao buscar a tabela MARC no banco de dados: ${err.message}`)
    }
}