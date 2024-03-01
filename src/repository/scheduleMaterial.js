const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} ScheduleMaterial
 * @property {String} ebeln
 * @property {String} ebelp
 * @property {String} etenr
 * @property {String} etens
 * @property {String} bstyp
 * @property {String} pstyp 
 * @property {String} fixkz
 * @property {String} matnr
 * @property {String} werks
 * @property {String} eindt
 * @property {String} menge
 * @property {String} dabmg
 * @property {String} lifnr
 * @property {String} umrez
 * @property {String} umren
 * @property {String} meins
 * @property {String} webaz
 * @property {String} fabkl
 */

/**
 * @typedef {Object} PlantMaterial
 * @property {String} matnr
 * @property {String} werks
 */


/**
 * Repository class for Schedule Material.
 */
class ScheduleMaterialRepository {

  constructor() {
  }

  /**
   * List all Schedule Materials.
   * @returns {Promise<ScheduleMaterial[]>} - A promise that resolves to an array of ScheduleMaterial objects.
   */
  listAll = async () => {
    return await _listAll()
  }

  /**
   * Find a list of Schedule Materials by filters.
   * @param {string[]} listPlantMaterial - An array of plant material codes.
   * @param {string[]} listBstyp - An array of BSTYP codes.
   * @param {string[]} listFactoryDate - An array of factory dates.
   * @param {string[]} listPstyp - An array of PSTYP codes. 
   * @returns {Promise<ScheduleMaterial[]>} - A promise that resolves to an array of ScheduleMaterial objects.
   */
  findListByFilters = async (table, listPlantMaterial, listBstyp, listFactoryDate, listPstyp) => {
    if (table === 'MDBS') {
      return await _findListByFiltersMDBS(listPlantMaterial, listBstyp, listFactoryDate, listPstyp)
    } else if (table === 'MDLA') {
      return await _findListByFiltersMDLA(listPlantMaterial, listBstyp, listFactoryDate, listPstyp)
    }

  }

}

module.exports = new ScheduleMaterialRepository()

async function _listAll() {
  const service = await cds.connect.to('db')

  const { MDBS } = service.entities

  try {
    return await service.run(SELECT.from(MDBS).where({
      mandt: ApplicationEnvironment.MandanteSAP
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`01- Erro ao buscar a tabela MDBS no banco de dados: ${err.message}`)
  }
}

/**
 * Find a list of Schedule Materials by filters.
 * @param {string[]} listPlantMaterial - An array of plant material codes.
 * @param {string[]} listBstyp - An array of BSTYP codes.
 * @param {string[]} listFactoryDate - An array of factory dates.
 * @param {string[]} listPstyp - An array of PSTYP codes.
 * @returns {Promise<ScheduleMaterial[]>} - A promise that resolves to an array of ScheduleMaterial objects.
 */
async function _findListByFiltersMDLA(listMaterialPlant, listBstyp, listFactoryDate, listPstyp) {
  const service = await cds.connect.to('db')

  const { MDLA, EKKO, T001W } = service.entities

  const conditionalMaterial = _prepareSQLWhereFromArrayObjectToStringMatnr(listMaterialPlant)
  const conditionalPlant = _prepareSQLWhereFromArrayObjectToString(listMaterialPlant)
  const conditionalBstyp = _prepareSQLWhereFromArrayToString(listBstyp, 'a.bstyp')
  const conditionalPstyp = _prepareSQLWhereFromArrayToString(listPstyp, 'a.pstyp')
  const conditionaleindt = _prepareSQLWhereFromArrayToDate(listFactoryDate, 'a.eindt')

  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          a.mandt,
          a.ebeln,
          a.ebelp,
          a.etens,
          a.bstyp,
          a.pstyp,
          a.matnr,
          a.werks,
          a.eindt,
          a.menge,
          a.dabmg,
          b.lifnr,
          a.umrez,
          a.umren,
          a.meins,
          a.webaz,
          c.fabkl
          FROM ${MDLA.name} AS a
          INNER JOIN ${EKKO.name} AS b
            ON a.ebeln = b.ebeln
            AND a.mandt = b.mandt
          INNER JOIN ${T001W.name} AS c
            ON a.werks = c.werks
            AND a.mandt = c.mandt
          WHERE a.mandt = '${ApplicationEnvironment.MandanteSAP}'
            AND ( ${conditionalMaterial} )
            AND ( ${conditionalPlant} )
            AND ( ${conditionaleindt} )
            AND ( ${conditionalBstyp} )          
            AND ( ${conditionalPstyp} )
            AND a.loekz = ''
            AND a.elikz = '' `
    )

    return await service.run(cqlSelect);

  } catch (err) {
    // Erro New Relic
    logger.error(`02- Erro ao buscar a tabela MDLA no banco de dados: ${err.message}`)
  }
}

/**
 * Find a list of Schedule Materials by filters.
 * @param {string[]} listPlantMaterial - An array of plant material codes.
 * @param {string[]} listBstyp - An array of BSTYP codes.
 * @param {string[]} listFactoryDate - An array of factory dates.
 * @param {string[]} listPstyp - An array of PSTYP codes.
 * @returns {Promise<ScheduleMaterial[]>} - A promise that resolves to an array of ScheduleMaterial objects.
 */
async function _findListByFiltersMDBS(listMaterialPlant, listBstyp, listFactoryDate, listPstyp) {
  const service = await cds.connect.to('db')

  const { MDBS, EKKO, T001W } = service.entities

  const conditionalPlant = _prepareSQLWhereFromArrayObjectToString(listMaterialPlant)
  const conditionalMaterial = _prepareSQLWhereFromArrayObjectToStringMatnr(listMaterialPlant)
  const conditionalBstyp = _prepareSQLWhereFromArrayToString(listBstyp, 'a.bstyp')
  const conditionalPstyp = _prepareSQLWhereFromArrayToString(listPstyp, 'a.pstyp')
  const conditionaleindt = _prepareSQLWhereFromArrayToDate(listFactoryDate, 'a.eindt')

  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          a.mandt,
          a.ebeln,
          a.ebelp,
          a.etenr,
          a.bstyp,
          a.pstyp,
          a.fixkz,
          a.matnr,
          a.werks,
          a.eindt,
          a.menge,
          a.dabmg,
          b.lifnr,
          a.umrez,
          a.umren,
          a.meins,
          a.webaz,
          c.fabkl
          FROM ${MDBS.name} AS a
          INNER JOIN ${EKKO.name} AS b
            ON a.ebeln = b.ebeln
            AND a.mandt = b.mandt
          INNER JOIN ${T001W.name} AS c
            ON a.werks = c.werks
            AND a.mandt = c.mandt
            WHERE a.mandt = '${ApplicationEnvironment.MandanteSAP}'
              AND ( ${conditionalMaterial} )
              AND ( ${conditionalPlant} )
              AND ( ${conditionaleindt} ) 
              AND ( ${conditionalBstyp} )
              AND ( ${conditionalPstyp} )
              AND a.loekz = ''
              AND a.elikz = '' `
    )

    return await service.run(cqlSelect);

  } catch (err) {
    // Erro New Relic
    logger.error(`03- Erro ao buscar a tabela MDBS no banco de dados: ${err.message}`)
  }
}

function _prepareSQLWhereFromArrayToString(listProperty, property) {
  let whereClause = ''
  for (let i = 0; i < listProperty.length; i++) {
    whereClause += ` ${property} = '${listProperty[i]}' `
    if (i < listProperty.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}

function _prepareSQLWhereFromArrayObjectToStringMatnr(listMaterialPlant) {

  let KeyMatnr = []

  for (let i = 0; i < listMaterialPlant.length; i++) {

    if (!KeyMatnr.includes(listMaterialPlant[i].material)) {
      KeyMatnr.push(
        listMaterialPlant[i].material
      )
    }
  }

  let whereClause = ''
  for (let i = 0; i < KeyMatnr.length; i++) {
    whereClause += ` (a.matnr = '${KeyMatnr[i]}') `
    if (i < KeyMatnr.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}

function _prepareSQLWhereFromArrayObjectToString(listMaterialPlant) {

  let KeyWerks = []

  for (let i = 0; i < listMaterialPlant.length; i++) {

    if (!KeyWerks.includes(listMaterialPlant[i].plant)) {
      KeyWerks.push(
        listMaterialPlant[i].plant
      )
    }
  }

  let whereClause = ''
  for (let i = 0; i < KeyWerks.length; i++) {
    whereClause += ` (a.werks = '${KeyWerks[i]}') `
    if (i < KeyWerks.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}

function _prepareSQLWhereFromArrayToDate(listProperty, property) {
  let whereClause = ''
  for (let i = 0; i < listProperty.length; i++) {
    whereClause += ` ${property} > '${listProperty[i]}' `
    if (i < listProperty.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}