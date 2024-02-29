const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class LocExtRepository {

    listAll = async () => {
        return await _listAll()
    }

}

module.exports = new LocExtRepository()

/**
 * Funções Privadas
 */

async function _listAll() {

    const service = await cds.connect.to('db')
    const { LOC_EXT } = service.entities

    if (ApplicationEnvironment.gsWerks !== '') {

        try {
            const cqlSelect = cds.parse.cql(
                `SELECT
                mandt,
                locno,
                lifnr,
                nodetype
                FROM ${LOC_EXT.name} 
                WHERE mandt = '${ApplicationEnvironment.MandanteSAP}'
                  AND locno = '${ApplicationEnvironment.gsWerks}'
                  AND nodetype = '${ApplicationEnvironment.Nodetype}'`
            )

            return await service.run(cqlSelect);

        } catch (err) {
            // Erro New Relic
            logger.error(`Erro ao buscar a tabela LOC_EXT no banco de dados: ${err.message}`)
        }

    } else {

        try {
            const cqlSelect = cds.parse.cql(
                `SELECT
                mandt,
                locno,
                lifnr,
                nodetype
                FROM ${LOC_EXT.name} 
                WHERE mandt = '${ApplicationEnvironment.MandanteSAP}'
                  AND nodetype = 'PL'`
            )

            return await service.run(cqlSelect);

        } catch (err) {
            // Erro New Relic
            logger.error(`Erro ao buscar a tabela LOC_EXT no banco de dados: ${err.message}`)
        }

    }
}