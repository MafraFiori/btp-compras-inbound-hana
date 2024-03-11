const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} PurchaseRequisition
 * @property {String} bnfpo
 * @property {String} bnfpo
 * @property {String} bstyp
 * @property {String} pstyp
 * @property {String} matnr
 * @property {String} werks
 * @property {String} lfdat
 * @property {String} fixkz
 * @property {String} menge
 * @property {String} lifnr
 * @property {String} flief
 * @property {String} ebakz
 * @property {String} statu
 * @property {String} webaz
 * @property {String} fabkl
 * @property {String} rsnum
 */

/**
 * @typedef {Object} PlantMaterial
 * @property {String} matnr
 * @property {String} werks
 */


/**
 * Represents a Purchase Requisition.
 * @class
 */
class PurchaseRequisitionRepository {

  /**
   * Creates an instance of PurchaseRequisition.
   */
  constructor() {
  }

  /**
   * Returns a list of all Purchase Requisitions.
   * @returns {Promise<PurchaseRequisition[]>} A Promise that resolves to an array of Purchase Requisitions.
   */
  listAll = async () => {
    return await _listAll()
  }

  /**
   * Returns a list of Purchase Requisitions filtered by the given parameters.
   * @param {Array} listPlantMaterial - An array of plant materials to filter by.
   * @param {Array} listBstyp - An array of BSTYPs to filter by.
   * @param {Array} listPstyp - An array of PSTYPs to filter by.
   * @returns {Promise<PurchaseRequisition[]>} A Promise that resolves to an array of filtered Purchase Requisitions.
   */
  findListByFilters = async (destiny, listPlantMaterial, listFactoryDate, ParmPstyp) => {
    if (destiny != 'P') {
      return await _findListByFilters(listPlantMaterial, listFactoryDate, ParmPstyp)
    } else {
      return await _findListByFiltersNoDestiny(listPlantMaterial, listFactoryDate, ParmPstyp)
    }
  }
}

module.exports = new PurchaseRequisitionRepository()

async function _listAll() {
  const service = await cds.connect.to('db')

  const { EBAN } = service.entities

  try {
    return await service.run(SELECT.from(EBAN).where({
      mandt: ApplicationEnvironment.MandanteSAP
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela EBAN no banco de dados: ${err.message}`)
  }
}

async function _findListByFilters(listMaterialPlant, listFactoryDate, listPstyp) {
  const service = await cds.connect.to('db')
  const { EBAN, T001W } = service.entities
  const conditionalMaterialPlant = _prepareSQLWhereFromArrayObjectToString(listMaterialPlant)
  const conditionallfdat = _prepareSQLWhereFromArrayToDate(listFactoryDate, 'a.lfdat')
  const conditionalPstyp = _prepareSQLWhereFromArrayToString(listPstyp, 'a.pstyp')

  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          a.mandt,
          a.banfn,
          a.bnfpo,
          a.bstyp,
          a.pstyp,
          a.matnr,
          a.werks,
          a.lfdat,
          a.fixkz,
          a.menge,
          a.lifnr,
          a.flief,
          a.ebakz,
          a.statu,
          a.webaz,
          a.rsnum,
          c.fabkl,
          a.loekz,
          a.verid
          FROM ${EBAN.name} AS a
          INNER JOIN ${T001W.name} AS c
            ON a.werks = c.werks
            AND a.mandt = c.mandt
          WHERE ${conditionalMaterialPlant}
            AND ${conditionallfdat}  
            AND a.loekz = ''
            AND a.statu = 'N'           
            AND ( ${conditionalPstyp} )
            AND a.ebakz = ''
            AND a.verid != 'VSUB'`
    )

    return await service.run(cqlSelect);

  } catch (err) {
    // Erro New Relic
    logger.error(`01 - Erro ao buscar a tabela EBAN no banco de dados: ${err.message}`)
  }
}

async function _findListByFiltersNoDestiny(listMaterialPlant, listFactoryDate, listPstyp) {
  const service = await cds.connect.to('db')
  const { EBAN, T001W } = service.entities
  const conditionalMaterialPlant = _prepareSQLWhereFromArrayObjectToString(listMaterialPlant)
  const conditionallfdat = _prepareSQLWhereFromArrayToDate(listFactoryDate, 'a.lfdat')
  const conditionalPstyp = _prepareSQLWhereFromArrayToString(listPstyp, 'a.pstyp')


  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          a.mandt,
          a.banfn,
          a.bnfpo,
          a.bstyp,
          a.pstyp,
          a.matnr,
          a.werks,
          a.lfdat,
          a.fixkz,
          a.menge,
          a.lifnr,
          a.flief,
          a.ebakz,
          a.statu,
          a.webaz,
          a.rsnum,
          c.fabkl,
          a.loekz,
          a.verid
          FROM ${EBAN.name} AS a
          INNER JOIN ${T001W.name} AS c
            ON a.werks = c.werks
            AND a.mandt = c.mandt
            WHERE a.mandt = '${ApplicationEnvironment.MandanteSAP}'
              AND ${conditionalMaterialPlant}
              AND ${conditionallfdat} 
              AND a.loekz = ''
              AND a.statu = 'N'           
              AND ${conditionalPstyp} 
              AND a.ebakz = ''
              AND a.verid != 'VSUB'`
    )

    return await service.run(cqlSelect);

  } catch (err) {
    // Erro New Relic
    logger.error(`02- Erro ao buscar a tabela EBAN no banco de dados: ${err.message}`)
  }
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

function _prepareSQLWhereFromArrayToString(listProperty, property) {

  if (!listProperty) {
    return false
  } else {
    let whereClause = ''
    for (let i = 0; i < listProperty.length; i++) {
      whereClause += ` ${property} = '${listProperty[i]}' `
      if (i < listProperty.length - 1) {
        whereClause += ' OR '
      }
    }
    return whereClause
  }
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