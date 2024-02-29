const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} logsys
 * @property {String} pp_sos_id
 * @property {String} verid
 * @property {String} matnr
 */

/**
 * Repository for Time Profiles.
 */
class SupplyHeaderRepository {

  constructor() {
  }

  /**
   * List all PurchaseOrgs.
   * @returns {Promise<TimeProfiles[]>} A promise that resolves to an array of PurchaseOrg objects.
   */
  listAll = async (listPurchaseRequisition) => {
    return await _listAll(listPurchaseRequisition)
  }

  /**
   * Find a list of Time Profiles by ID and level.
   * @param {String} id - The ID of the Time Profile.
   * @param {String} level - The level of the Time Profile.
   * @returns {Promise<TimeProfiles[]>} A promise that resolves to an array of TimeProfile objects.
   */
  findListByIdLevel = async () => {
    return await _findListByIdLevel()
  }

}

module.exports = new SupplyHeaderRepository()

/**
 * Funções Privadas
 */

async function _listAll(listPurchaseRequisition) {
  const service = await cds.connect.to('db')
  const { SOSHEAD } = service.entities

  const conditionalMaterialVerid = _prepareSQLWhereFromArrayObjectToString(listPurchaseRequisition)

  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          logsys    ,
          pp_sos_id ,
          verid     ,
          matnr     
          FROM ${SOSHEAD.name}
          WHERE mandt = '${ApplicationEnvironment.MandanteSAP}'
            AND ${conditionalMaterialVerid}`
    )

    return await service.run(cqlSelect);

  } catch (err) {
    // Erro New Relic
    logger.error(`01- Erro ao buscar a tabela EBAN no banco de dados: ${err.message}`)
  }

}

async function _findListByIdLevel() {
  const service = await cds.connect.to('db')
  const { SOSHEAD } = service.entities

  try {
    return await service.run(SELECT.from(SOSHEAD).where({
      mandt: ApplicationEnvironment.MandanteSAP,
      matnr: ApplicationEnvironment.matnr,
      verid: ApplicationEnvironment.verid
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela SOSHEAD no banco de dados: ${err.message}`)
  }

}

function _prepareSQLWhereFromArrayObjectToString(listPurchaseRequisition) {
  let whereClause = ''
  for (let i = 0; i < listPurchaseRequisition.length; i++) {
    whereClause += ` (matnr = '${listPurchaseRequisition[i].matnr}' AND verid = '${listPurchaseRequisition[i].verid}') `
    if (i < listPurchaseRequisition.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}