const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')


/**
 * @typedef {Object} Material
 * @property {String} matnr
 * @property {String} werks
 * @property {String} bstrf
 * @property {String} bstmi
 * @property {String} bstma
 * @property {String} maktx
 * @property {String} meins
 * @property {String} bstme 
 */

/**
 * @typedef {Object} PlantMaterial
 * @property {String} material
 * @property {String} plant
  */

/**
 * Repository for Material.
 */
class MaterialRepository {

  constructor() {
  }

  /**
   * List all  Materials.
   * @returns {Promise<Material[]>} - A promise that resolves to an array of Material objects.
   */
  listAll = async () => {
    return await _listAll()
  }

  /**
   * Find a Materials by Material and Plant.
   * @param {PlantMaterial[]} listMaterial - An array of Material and Plant IDs.
   * @returns {Promise<Material[]>} - A promise that resolves to an array of Material objects.
   */
  findListByMaterialWerks = async (listPlantMaterial) => {
    return await _findListByMaterialWerks(listPlantMaterial)
  }

}

module.exports = new MaterialRepository()

async function _listAll() {
  const service = await cds.connect.to('db')

  const { MARA } = service.entities

  try {
    return await service.run(SELECT.from(MARA).where({
      mandt: ApplicationEnvironment.MandanteSAP
    }));

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela MARA no banco de dados: ${err.message}`)
  }
}

/**
 * 
 * @param {PlantMaterial[]} listMaterialPlant 
 * @returns {Promise<Material[]>}
 */
async function _findListByMaterialWerks(listMaterialPlant) {
  const service = await cds.connect.to('db')

  const { MARA, MARC, MAKT } = service.entities

  const conditionalMaterialPlant = _prepareSQLWhereFromArrayObjectToString(listMaterialPlant)

  try {
    const cqlSelect = cds.parse.cql(
      `SELECT
          a.mandt,
          a.matnr,
          b.werks,
          b.bstmi,
          b.bstma,
          b.bstrf
          FROM ${MARA.name} AS a
          INNER JOIN ${MARC.name} AS b
            ON a.matnr = b.matnr
            AND a.mandt = b.mandt
          INNER JOIN ${MAKT.name} AS c
              ON a.matnr = c.matnr
              AND a.mandt = c.mandt
              AND c.spras = 'P'
          WHERE a.mandt = '${ApplicationEnvironment.MandanteSAP}'
          AND ${conditionalMaterialPlant} `
    )

    return await service.run(cqlSelect);

    // Avaliar como criar um melhor cenário para result
  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao buscar a tabela MARA no banco de dados: ${err.message}`)
  }
}

function _prepareSQLWhereFromArrayObjectToString(listMaterialPlant) {
  let whereClause = ''
  for (let i = 0; i < listMaterialPlant.length; i++) {
    whereClause += ` (a.matnr = '${listMaterialPlant[i].material}' AND b.werks = '${listMaterialPlant[i].plant}') `
    if (i < listMaterialPlant.length - 1) {
      whereClause += ' OR '
    }
  }
  return whereClause
}