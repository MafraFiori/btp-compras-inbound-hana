const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} Parametros
 * @property {String} devclass
 * @property {String} param
 * @property {String} seq
 * @property {String} low
 */

class ParamsRepository {

  constructor() {
  }

  /**
   * 
   * @returns {Parametros[]}
   */
  listAll = async (pParam) => {
    return await _listAll(pParam)
  }

}

// Is correct the definition below?
module.exports = new ParamsRepository()

/**
 * Funções Privadas
 */

async function _listAll(pParam) {
  const service = await cds.connect.to('db')

  const { PARAMETROS } = service.entities

  try {
    return await service.run(SELECT.from(PARAMETROS).where({
      devclass: ApplicationEnvironment.PackageSAP,
      param: pParam
    }));

  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela Parametros no banco de dados: ${err.message}`)
  }
}
