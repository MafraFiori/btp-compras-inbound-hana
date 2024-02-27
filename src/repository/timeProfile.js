const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} TimeProfiles
 * @property {String} ibp_system_id
 * @property {String} tpid
 * @property {String} tplevel
 * @property {String} periodid
 * @property {String} perioddesc
 * @property {String} periodstartdate
 * @property {String} periodenddate
 */

/**
 * Repository for Time Profiles.
 */
class TimeProfilesRepository {

  constructor() {
  }

  /**
   * List all PurchaseOrgs.
   * @returns {Promise<TimeProfiles[]>} A promise that resolves to an array of PurchaseOrg objects.
   */
  listAll = async () => {
    return await _listAll()
  }

  /**
   * Find a list of Time Profiles by ID and level.
   * @param {String} id - The ID of the Time Profile.
   * @param {String} level - The level of the Time Profile.
   * @returns {Promise<TimeProfiles[]>} A promise that resolves to an array of TimeProfile objects.
   */
  findListByIdLevel = async (id, level) => {
    return await _findListByIdLevel(id, level)
  }

}


module.exports = new TimeProfilesRepository()

/**
 * Funções Privadas
 */

async function _listAll() {
  const service = await cds.connect.to('db')

  const { TIMEPRF } = service.entities

  try {
    return await service.run(SELECT.from(TIMEPRF).where({
      client: ApplicationEnvironment.MandanteSAP,
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela TimeProfile no banco de dados: ${err.message}`)
  }
}

async function _findListByIdLevel(id, level) {
  const service = await cds.connect.to('db')

  const { TIMEPRF } = service.entities

  try {
    return await service.run(SELECT.from(TIMEPRF).where({
      client: ApplicationEnvironment.MandanteSAP,
      tpid: id,
      tplevel: level
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela TimeProfile no banco de dados: ${err.message}`)
  }
}


