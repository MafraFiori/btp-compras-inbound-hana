require('../util/jsdoc')
require('dotenv/config')

const oMaterialRepository = require('../repository/material')

const logger = require('../util/logger')
const xsenv = require("@sap/xsenv")
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')
const { registerDestination } = require('@sap-cloud-sdk/connectivity')


class lanesPesosService {
  lanesPesosService = async (req) => {
    return await _outboundPurchase(req.body)
  }

}

module.exports = new lanesPesosService()

/**
 * Private function of outboundPurchase
 * @param {OutboundPurchaseOrder} payloadOutbounPurchase
 */
async function _outboundPurchase(payloadOutbounPurchase) {
  generateDestination()
  const listParametros = await oParamsRepository.listAll()
  const listPlantMaterialConditional = _getListMaterialPlantFromPayload(payloadOutbounPurchase)

  // 2, 3, 4
  const { listBstyp, listPstyp } = await _selectPstypAndBstyp(listParametros, payloadOutbounPurchase.RuleType)

  // 7
  const listTimeProfile = await oTimeProfileRepository
    .findListByIdLevel(payloadOutbounPurchase.TimeProfileId, payloadOutbounPurchase.TimeProfileLevel)

  // 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18
  let listPlanoConsolidado = _preparePlanoConsolidado(payloadOutbounPurchase, listTimeProfile)

  // 19
  const listFactoryDate = await _listFactoryDate(listParametros)

  // 23, 24, 25, 26, 26, 28
  const listErpFix = await _prepareErpFix(listPlantMaterialConditional,
    listBstyp,
    listFactoryDate,
    listPstyp,
    listTimeProfile
  )

  // 29
  const listPurchaseRequisition = await oPurchaseRequisitionRepository.findListByFilters(
    listPlantMaterialConditional,
    listBstyp,
    listPstyp
  )

  // 30
  if (payloadOutbounPurchase.ValidateOrderFix === 'X') {
    listPlanoConsolidado = await _discountQuantityInOrderHasExist(listErpFix, listPlanoConsolidado)
  }

  // 31 Logics of Logs

  // 32, 33, 34, 35
  await _deletePurchaseRequisition(listPurchaseRequisition)

  // 5, 20, 21, 22, 36
  await _createAllPurchaseRequisitions(payloadOutbounPurchase, listPlanoConsolidado, listParametros, listPlantMaterialConditional)

}

/**
 * @param {OutboundPurchaseOrder} payloadOutbounPurchase
 * @param {PlanoConsolidado[]} listPlanoConsolidado 
 * @param {Parametros[]} listParametros 
 * @param {PlantMaterial[]} listPlantMaterialConditional
 */
async function _createAllPurchaseRequisitions(payloadOutbounPurchase, listPlanoConsolidado, listParametros, listPlantMaterialConditional) {
  let quantityBalance = 0;

  // 5
  const listPurchaseOrg = await oPurchaseOrganizationRepository.listAll()

  const listSupplierMaterialConditional = _getListMaterialSupplierFromPayload(payloadOutbounPurchase)
  // 20
  const listProdVersionMat = await oProdVersionMatRepository.findListByMaterialWerks(
    listPlantMaterialConditional
  )

  // 21
  const listMaterial = await oMaterialRepository.findListByMaterialWerks(
    listPlantMaterialConditional
  )

  /** 22
   * @type {PurchasingSourceList[]}
   */
  let listPurchasingSourceList = []
  if (payloadOutbounPurchase.RuleType !== 'T') {
    listPurchasingSourceList = await oPurchasingSourceListRepository.findListByMaterialWerks(
      listPlantMaterialConditional
    )
  } else {
    listPurchasingSourceList = await oPurchasingSourceListRepository.findListByMaterialWerks(
      listSupplierMaterialConditional
    )
  }

  // 36
  const parameterTypePurchRequisition = listParametros
    .find(parametro => parametro.param === 'TYPE_PURCHASE_REQUISITION')

  /**
   * @type {PurchaseRequisitionData[]}
   */
  let listPurchaseRequisitionFirst = []
  /**
   * @type {PurchaseRequisitionData[]}
   */
  let listPurchaseRequisitionSecond = []

  listPlanoConsolidado.forEach((planoConsolidado) => {
    let tempPlant = '',
      tempMaterial = ''

    let bstmiValue = 0,
      bstrfValue = 0,
      bstmaValue = 0,
      gsmngValue = 0,
      quantValue = 0,
      modValue = 0

    if (planoConsolidado.werks !== tempPlant || planoConsolidado.matnr !== tempMaterial) {
      quantityBalance = 0
    }

    if (quantityBalance > planoConsolidado.gerar_ordem) {
      quantityBalance -= planoConsolidado.gerar_ordem
      planoConsolidado.gerar_ordem = 0
    } else {
      planoConsolidado.gerar_ordem -= quantityBalance
      quantityBalance = 0
    }

    if (planoConsolidado.gerar_ordem === 0) {
      return;
    }

    const material = listMaterial.find(material =>
      material.matnr === planoConsolidado.matnr &&
      material.werks === planoConsolidado.werks
    )

    if (material !== undefined) {
      const productionVersionMaterial = listProdVersionMat.find(prodVersionMat =>
        prodVersionMat.matnr === material.matnr &&
        prodVersionMat.werks === material.werks &&
        prodVersionMat.verid === 'VSUB'
      )

      if (productionVersionMaterial !== undefined) {
        bstmiValue = productionVersionMaterial.bstmiValue
        bstrfValue = productionVersionMaterial.bstrfValue
        bstmaValue = productionVersionMaterial.bstmaValue
        tempMaterial = productionVersionMaterial.matnr
      }
    } else {
      bstmiValue = material.bstmiValue
      bstrfValue = material.bstrfValue
      bstmaValue = material.bstmaValue
      tempMaterial = material.matnr
    }

    tempPlant = planoConsolidado.werks

    if (bstmiValue <= 1)
      bstmiValue = 0

    if (bstrfValue <= 1)
      bstrfValue = 0

    if (bstmaValue <= 1)
      bstmaValue = 0

    if (bstrfValue > 0 && bstmiValue === 0)
      bstmiValue = bstrfValue

    if (planoConsolidado.treg === '7') {
      bstmiValue = 0
      bstrfValue = 0
      bstmaValue = 0
    }

    if (planoConsolidado.gerar_ordem < bstmiValue) {
      if (bstmiValue > 0) {
        quantityBalance = bstmiValue - planoConsolidado.gerar_ordem
        gsmngValue = bstmiValue
      }
    } else if (planoConsolidado.gerar_ordem < bstmaValue && bstmaValue > 0) {
      // Round min always.
      let divContBstma = planoConsolidado.gerar_ordem / bstmaValue
      quantValue = parseInt(`'${divContBstma}'`)

      gsmngValue = bstmaValue

      modValue = planoConsolidado.gerar_ordem - (gsmngValue * quantValue)
    } else if (bstrfValue > 0) {
      // Round min always.
      let divContBstrf = planoConsolidado.gerar_ordem / bstrfValue
      quantValue = parseInt(`'${divContBstrf}'`)

      gsmngValue = quantValue * bstrfValue

      quantityBalance = gsmngValue - planoConsolidado.gerar_ordem
      modValue = 0
    }

    if (quantValue === 0)
      quantValue = 1

    for (let i = 0; i < quantValue; i++) {
      let purchaseRequisition = _prepareObjectPurchaseRequisitionToCreate(
        parameterTypePurchRequisition.low,
        planoConsolidado,
        material,
        listPurchasingSourceList,
        listPurchaseOrg
      )
      let purchaseRequisitionItem = purchaseRequisition.to_PurchaseReqnItem.results[0]

      if (gsmngValue > 0)
        purchaseRequisitionItem.OrderedQuantity = gsmngValue
      else
        purchaseRequisitionItem.OrderedQuantity = planoConsolidado.gerar_ordem

      if (!purchaseRequisition.OrderedQuantity === 0) {
        purchaseRequisition.items = [purchaseRequisitionItem]
        listPurchaseRequisitionFirst.push(purchaseRequisition)
      }
    }

    if (modValue !== 0)
      gsmngValue = modValue
    else
      gsmngValue = 0

    if (gsmngValue === 0)
      return;

    if (gsmngValue < bstmiValue) {
      quantityBalance = bstmiValue - modValue
      gsmngValue = bstmiValue
    }

    let purchaseRequisition = _prepareObjectPurchaseRequisitionToCreate(
      parameterTypePurchRequisition.low,
      planoConsolidado,
      material,
      listPurchasingSourceList,
      listPurchaseOrg
    )
    let purchaseRequisitionItem = purchaseRequisition.to_PurchaseReqnItem.results[0]

    purchaseRequisitionItem.OrderedQuantity = gsmngValue

    listPurchaseRequisitionSecond.push(purchaseRequisition)
  })

  let listResult = []
  // Create Purchase Requisition
  // 1 - listPurchaseRequisitionFirst
  for (let i = 0; i < listPurchaseRequisitionFirst.length; i++) {
    const purchaseRequisition = listPurchaseRequisitionFirst[i]
    const result = await purchaseRequisitionConn.createPurchaseRequisition(purchaseRequisition)
    listResult.push(result)
  }

  // 2 - listPurchaseRequisitionSecond
  for (let i = 0; i < listPurchaseRequisitionSecond.length; i++) {
    const purchaseRequisition = listPurchaseRequisitionSecond[i]
    const result = await purchaseRequisitionConn.createPurchaseRequisition(purchaseRequisition)
    listResult.push(result)
  }

  logger.info(listResult)
}

/**
 * 
 * @param {OutboundPurchaseOrder} outboundPurchaseOrder 
 * @param {TimeProfiles[]} listTimeProfile
 * @param {PlantMaterial[]} listPlantMaterialConditional
 * @returns {PlanoConsolidado[]}
 */
async function _preparePlanoConsolidado(outboundPurchaseOrder, listTimeProfile, listPlantMaterialConditional) {
  await ibpIntegrationConn.onStartConnection()
  /**
   * @type {PlanoConsolidado[]}
   */
  let listPlanoConsolidado = []
  /**
   * @type {CalculateReceiptDate[]}
   */
  let listCalculateReceiptDate = []

  // 8
  const listPlant = await oPlantRepository.findByListWerks(
    listPlantMaterialConditional.map(
      plantMaterial => plantMaterial.plant
    ))
  // 9
  const listPlantMaterial = await oPlantMaterialRepository.findByListMaterial(
    listPlantMaterialConditional.map(plantMaterial => plantMaterial.material)
  )
  // 10
  outboundPurchaseOrder.items.forEach(item => {
    /**
     * @type {PlanoConsolidado}
     */
    let planoConsolidado = {}

    // 11
    planoConsolidado.matnr = formatValueMaterial(item.Material)
    planoConsolidado.werks = item.PlantsOrigin
    planoConsolidado.treg = outboundPurchaseOrder.RuleType
    planoConsolidado.lifnr = item.PlantDestination
    planoConsolidado.quant_plan = item.PlanningQuantityTotal
    planoConsolidado.quant_fixa = item.FixQuantity

    // 12
    if (outboundPurchaseOrder.ValidateOrderFix === ''
      && item.PlanningQuantityTotal > item.FixQuantity) {
      planoConsolidado.gerar_ordem = item.PlanningQuantityTotal - item.FixQuantity
      planoConsolidado.menge = planoConsolidado.gerar_ordem
    } else {
      planoConsolidado.gerar_ordem = item.PlanningQuantityTotal
      planoConsolidado.menge = item.PlanningQuantityTotal
    }

    // 13
    let plant = listPlant.find(plant => plant.werks === item.PlantsOrigin)
    let plantMaterial = listPlantMaterial.find(plantMaterial =>
      plantMaterial.matnr === item.Material && plantMaterial.werks === item.PlantsOrigin
    )

    const calculoReceiptDate = {
      Datacompra: formatFromDateSapToDateObject(item.Date),
      Idfabrica: plant.fabkl,
      Prazodias: plantMaterial.webaz,
      Datafinal: undefined,
      Idheader: 'X'
    }

    planoConsolidado.dt_remessa = formatFromDateSapToDateObject(item.Date)

    // This rule not exists in ABAP
    planoConsolidado.ekorg = plant.ekorg

    listCalculateReceiptDate.push(calculoReceiptDate)
    listPlanoConsolidado.push(planoConsolidado)
  })

  // 14
  listCalculateReceiptDate = listCalculateReceiptDate
    .map(e => JSON.stringify(e))
    .reduce((acc, cur) => (acc.includes(cur) || acc.push(cur), acc), [])
    .map(e => {
      let json = JSON.parse(e)
      json.Datacompra = new Date(json.Datacompra)
      return json
    });

  listCalculateReceiptDate = await _listCalculateReceiptDate(listCalculateReceiptDate);

  // 15, 16, 17, 18
  listPlanoConsolidado.forEach(planoConsolidado => {
    let plant = listPlant.find(plant => plant.werks === planoConsolidado.werks)
    let plantMaterial = listPlantMaterial.find(plantMaterial =>
      plantMaterial.matnr === planoConsolidado.matnr && plantMaterial.werks === planoConsolidado.werks
    )

    const timePrfFirst = listTimeProfile.find(timeProfile =>
      timeProfile.periodstartdate <= formatFromDateObjectToDateSap(planoConsolidado.dt_remessa) &&
      timeProfile.periodenddate >= formatFromDateObjectToDateSap(planoConsolidado.dt_remessa))

    const calculoReceiptDate = listCalculateReceiptDate.find(calculoReceiptDate =>
      calculoReceiptDate.Datacompra === planoConsolidado.dt_remessa &&
      calculoReceiptDate.Idfabrica === plant.fabkl &&
      calculoReceiptDate.Prazodias === plantMaterial.webaz
    )

    if (calculoReceiptDate !== undefined) {
      planoConsolidado.dt_remessa = calculoReceiptDate.Datafinal
    }

    if (timePrfFirst !== undefined) {
      planoConsolidado.perioddesc = timePrfFirst.perioddesc
      planoConsolidado.periodstartdate = timePrfFirst.periodstartdate
    }

    const timePrfSecond = listTimeProfile.find(timeProfile =>
      timeProfile.periodstartdate <= formatFromDateObjectToDateSap(planoConsolidado.dt_remessa) &&
      timeProfile.periodenddate >= formatFromDateObjectToDateSap(planoConsolidado.dt_remessa))

    if (timePrfSecond !== undefined) {
      planoConsolidado.dt_remessa = timePrfSecond.periodstartdate
    }
  })

  return listPlanoConsolidado
}

/**
 * 
 * @param {PlantMaterial[]} listPlantMaterialConditional 
 * @param {String[]} listBstyp 
 * @param {String[]} listFactoryDate 
 * @param {String[]} listPstyp
 * @param {TimeProfiles[]} listTimeProfile
 * @returns {ErpFix[]} listErpFix
 */
async function _prepareErpFix(listPlantMaterialConditional, listBstyp, listFactoryDate, listPstyp, listTimeProfile) {
  /**
   * @type {CalculateReceiptDate[]}
   */
  let listCalculateReceiptDate = []

  /**
   * @type {ErpFix[]}
   */
  let listErpFix = []

  const listScheduleMaterialMDBS = await oScheduleMaterialRepository.findListByFilters(
    'MDBS',
    listPlantMaterialConditional,
    listBstyp,
    listFactoryDate,
    listPstyp
  )

  const listScheduleMaterialMDLA = await oScheduleMaterialRepository.findListByFilters(
    'MDLA',
    listPlantMaterialConditional,
    listBstyp,
    listFactoryDate,
    listPstyp
  )

  listCalculateReceiptDate = listScheduleMaterialMDBS.forEach(item => {
    return {
      Datacompra: formatFromDateSapToDateObject(item.eindt),
      Idfabrica: item.fabkl,
      Prazodias: item.webaz,
      Datafinal: undefined,
      Idheader: 'X'
    }
  })

  listCalculateReceiptDate = [...listCalculateReceiptDate, ...listScheduleMaterialMDLA.map(item => {
    return {
      Datacompra: formatFromDateSapToDateObject(item.eindt),
      Idfabrica: item.fabkl,
      Prazodias: item.webaz,
      Datafinal: undefined,
      Idheader: 'X'
    }
  })]

  // Function to reduce the same values in a object json
  listCalculateReceiptDate = listCalculateReceiptDate
    .map(e => JSON.stringify(e))
    .reduce((acc, cur) => (acc.includes(cur) || acc.push(cur), acc), [])
    .map(e => {
      let json = JSON.parse(e)
      json.Datacompra = new Date(json.Datacompra)
      return json
    });

  listCalculateReceiptDate = await _listCalculateReceiptDate(listCalculateReceiptDate)

  listErpFix = _returnListErpFix('MDBS', listScheduleMaterialMDBS, listCalculateReceiptDate, listTimeProfile)
  listErpFix = [...listErpFix, ..._returnListErpFix('MDLA', listScheduleMaterialMDLA, listCalculateReceiptDate, listTimeProfile)]

  return listErpFix

}

/**
 * 
 * @param {String} table 
 * @param {ScheduleMaterial[]} listScheduleMaterial 
 * @param {CalculateReceiptDate[]} listCalculateReceiptDate
 * @param {TimeProfiles[]} listTimeProfile
 * @returns {ErpFix[]} listErpFix
 */
async function _returnListErpFix(table, listScheduleMaterial, listCalculateReceiptDate, listTimeProfile) {
  return listScheduleMaterial.map(item => {
    /**
     * @type {ErpFix}
     */
    let erpFix = {}

    erpFix.matnr = formatValueMaterial(item.matnr)
    erpFix.werks = item.werks
    erpFix.lifnr = item.lifnr

    const CalculateReceiptDate = listCalculateReceiptDate.find(calculoReceiptDate =>
      calculoReceiptDate.Datacompra === formatFromDateSapToDateObject(item.eindt) &&
      calculoReceiptDate.Idfabrica === item.fabkl &&
      calculoReceiptDate.Prazodias === item.webaz
    )

    const timePrf = listTimeProfile.find(timeProfile =>
      timeProfile.periodstartdate <= formatFromDateObjectToDateSap(CalculateReceiptDate.Datafinal) &&
      timeProfile.periodenddate >= formatFromDateObjectToDateSap(CalculateReceiptDate.Datafinal))

    if (timePrf !== undefined) {
      erpFix.perioddesc = timePrf.perioddesc
      erpFix.periodstartdate = timePrf.periodstartdate
    }

    erpFix.menge = item.menge - item.dabmg
    if (table === 'MDBS') {
      erpFix.menge = (erpFix.menge * item.umrez) / item.umren
    }

    return erpFix
  })
}

/**
 * 
 * @param {ErpFix[]} listErpFix 
 * @param {PlanoConsolidado[]} listPlanoConsolidado 
 * @returns {PlanoConsolidado[]} listPlanoConsolidado
 */
async function _discountQuantityInOrderHasExist(listErpFix, listPlanoConsolidado) {
  let listErpFixFilter = listErpFix.filter(erpFix => erpFix.menge > 0)

  for (let j = 0; j < listErpFixFilter.length; j++) {
    const erpFix = listErpFixFilter[j]
    let quantityOrder = erpFix.menge

    const listPlanoConsolidadoFiltered = listPlanoConsolidado.filter(planoConsolidado =>
      planoConsolidado.matnr === erpFix.matnr &&
      planoConsolidado.werks === erpFix.werks &&
      planoConsolidado.lifnr === erpFix.lifnr)

    for (let i = 0; i < listPlanoConsolidadoFiltered.length; i++) {

      if (quantityOrder <= 0) {
        break;
      }

      if (listPlanoConsolidadoFiltered[i].periodstartdate >= erpFix.periodstartdate) {
        if (quantityOrder > listPlanoConsolidadoFiltered[i].gerar_ordem) {
          quantityOrder -= listPlanoConsolidadoFiltered[i].gerar_ordem
          listPlanoConsolidadoFiltered[i].gerar_ordem = 0
        } else {
          listPlanoConsolidadoFiltered[i].gerar_ordem -= quantityOrder
          quantityOrder = 0
        }
      }
    }
  }

  return listPlanoConsolidado

}

/**
 * 
 * @param {PurchaseRequisition[]} listPurchaseRequisition 
 */
async function _deletePurchaseRequisition(listPurchaseRequisition) {
  /**
   * @type {GenericResult[]}
   */
  let listResultFromApi = []

  await purchaseRequisitionConn.onStartConnection()

  let listRemoveDuplicateFromBanfn = listPurchaseRequisition.filter((arr, index, self) =>
    index === self.findIndex((t) => (t.banfn === arr.banfn)))

  const listEbanx = listRemoveDuplicateFromBanfn.filter(purchaseRequisition =>
    purchaseRequisition.rsnum !== '' ||
    purchaseRequisition.statu !== 'N'
  )

  const listEbanr = listRemoveDuplicateFromBanfn.filter(purchaseRequisition =>
    purchaseRequisition.rsnum === '' ||
    purchaseRequisition.statu !== 'NE'
  )

  const listDeletePurchaseRequisition = [...listEbanx, ...listEbanr]

  for (let i = 0; i < listDeletePurchaseRequisition.length; i++) {
    const purchaseRequisition = listDeletePurchaseRequisition[i]
    const result = await purchaseRequisitionConn.deletePurchaseRequisition(purchaseRequisition)

    listResultFromApi.push(result)
  }

  // Loggers 33 and 35
}


/**
 * @param {String} purchaseRequisitionType
 * @param {PlanoConsolidado} planoConsolidado
 * @param {Material} material
 * @param {PurchasingSourceList[]} listPurchasingSourceList
 * @param {PurchaseOrg[]} listPurchaseOrg
 * @returns {PurchaseRequisitionData}
 */
async function _prepareObjectPurchaseRequisitionToCreate(purchaseRequisitionType, planoConsolidado, material, listPurchasingSourceList, listPurchaseOrg) {
  /**
   * @type {PurchaseRequisitionData}
   */
  let purchaseRequisition = {};
  /**
   * @type {PurchaseRequisitionItem}
   */
  let purchaseRequisitionItem = {}

  // Header
  purchaseRequisition.PurchaseRequisitionType = purchaseRequisitionType

  purchaseRequisitionItem.PurchaseRequisitionItem = '10'
  purchaseRequisitionItem.RequisitionerName = 'SAPIBP'
  purchaseRequisitionItem.Material = planoConsolidado.matnr
  purchaseRequisitionItem.DeliveryDate = planoConsolidado.dt_remessa
  purchaseRequisitionItem.PurchaseRequisitionItemText = material.maktx
  // purchaseRequisitionItem.Supplier = planoConsolidado.lifnr

  if (planoConsolidado.treg === 'L') {
    // Item
    purchaseRequisitionItem.PurReqnOrigin = 'R'
    purchaseRequisitionItem.PurchaseRequisitionItemCategory = '3'
    purchaseRequisitionItem.FixedSupplier = planoConsolidado.lifnr
    purchaseRequisitionItem.PurchasingOrganization = planoConsolidado.ekorg // null

    // Rule different int ABAP p_treg NE T
    purchaseRequisitionItem.Plant = planoConsolidado.werks
    const purchasingSource = listPurchasingSourceList.find(purchasingSource =>
      planoConsolidado.matnr === purchasingSource.matnr &&
      planoConsolidado.werks === purchasingSource.werks &&
      planoConsolidado.lifnr === purchasingSource.lifnr
    )
    if (purchasingSource !== undefined) {
      purchaseRequisitionItem.PurchaseContract = purchasingSource.ebeln
      purchaseRequisitionItem.PurchaseContractItem = purchasingSource.ebelp
    }

  } else {

    const purchaseOrg = listPurchaseOrg.find(purchaseOrg =>
      purchaseOrg.werks === planoConsolidado.werks &&
      purchaseOrg.ekorg === planoConsolidado.ekorg // null
    )

    if (purchaseOrg !== undefined) {
      purchaseRequisitionItem.PurchasingOrganization = purchaseOrg.ekorg
    } else {
      const purchaseOrgWerks = listPurchaseOrg.find(purchaseOrg =>
        purchaseOrg.werks === planoConsolidado.werks
      )
      if (purchaseOrgWerks !== undefined) {
        purchaseRequisitionItem.PurchasingOrganization = purchaseOrgWerks.ekorg
      }
    }

    if (planoConsolidado.treg === '7') {
      purchaseRequisitionItem.PurReqnOrigin = '7'
      purchaseRequisitionItem.SupplyingPlant = planoConsolidado.lifnr
    } else if (planoConsolidado.treg === '') {
      if (planoConsolidado.lifnr !== '') {

        purchaseRequisitionItem.FixedSupplier = planoConsolidado.lifnr

        if (planoConsolidado.treg !== 'T') {
          purchaseRequisitionItem.Plant = planoConsolidado.werks

          const purchasingSource = listPurchasingSourceList.find(purchasingSource =>
            planoConsolidado.matnr === purchasingSource.matnr &&
            planoConsolidado.werks === purchasingSource.werks &&
            planoConsolidado.lifnr === purchasingSource.lifnr
          )
          if (purchasingSource !== undefined) {
            if (purchasingSource.eortp === 3)
              purchaseRequisitionItem.PurchasingDocumentItemCategory = '3'

            purchaseRequisitionItem.PurchaseContract = purchasingSource.ebeln
            purchaseRequisitionItem.PurchaseContractItem = purchasingSource.ebelp
          }

          const purchasingSourceWerks = listPurchasingSourceList.find(purchasingSource =>
            planoConsolidado.matnr === purchasingSource.matnr &&
            planoConsolidado.lifnr === purchasingSource.lifnr
          )

          if (purchasingSourceWerks !== undefined)
            purchaseRequisitionItem.Plant = purchasingSourceWerks.werks
        }
      }
    }
  }

  purchaseRequisition.to_PurchaseReqnItem.results = [purchaseRequisitionItem]

  return purchaseRequisition
}

/**
 * Functions belows are used to help the main function.
 */

/**
 * @param {CalculateReceiptDate[]} listCalculateReceiptDate
 * @returns {CalculateReceiptDate[]} listCalculateReceiptDate
 */
async function _listCalculateReceiptDate(listCalculateReceiptDate) {
  /**
   * @type {FactoryDate}
   */
  let payloadFactoryDate = {}

  payloadFactoryDate.Idheader = 'X'
  payloadFactoryDate.items = listCalculateReceiptDate

  const result = await ibpIntegrationConn.calculateFactoryDate(payloadFactoryDate)

  return result.items
}

/**
 * @param {Parametros[]} listParametros 
 * @returns {String[]} listFactoryDate
 */
async function _listFactoryDate(listParametros) {
  /**
   * @type {FatorDate}
   */
  let fatorDate = {}

  let daysFactory = listParametros
    .find(parametro => parametro.param === 'COMPRA_FATOR')
    .low

  fatorDate.Idfabrica = 'X'
  fatorDate.items = [
    {
      Datainicial: new Date(),
      Idfabrica: 'X',
      Diasfator: daysFactory
    }
  ]

  const result = await ibpIntegrationConn.calculateDateFator(fatorDate)

  return result.items.map(item => formatFromDateObjectToDateSap(item.Datafim))
}

/**
 * @param {Parametros[]} listParametros
 * @returns {BstypPstyp} Object containing listBstyp and listPstyp 
 */
async function _selectPstypAndBstyp(listParametros, ruleType) {
  let listBstyp = []
  let listPstyp = []

  listPstyp = listParametros
    .filter(parametro => parametro.param === 'PSTYP')
    .map(parametro => parametro.low)

  listBstyp = listParametros
    .filter(parametro => parametro.param === 'BSTYP')
    .map(parametro => parametro.low)

  if (listPstyp === undefined || listPstyp.length === 0) {
    listPstyp = ['3']
  }

  if (listBstyp === undefined || listBstyp.length === 0) {
    listBstyp = ['B', 'F', 'K', 'L']
  }

  if (ruleType === 'U' || ruleType === 'T' || ruleType === '0') {
    listPstyp.push('0')
  } else if (ruleType === 'L') {
    listPstyp.push('3')
  } else if (ruleType === '7') {
    listPstyp.push('7')
  } else {
    listPstyp.push('0')
    listPstyp.push('3')
  }

  listPstyp = [...new Set(listPstyp)];
  listPstyp = [...new Set(listBstyp)];

  return { listBstyp, listPstyp }
}

/**
 * 
 * @param {OutboundPurchaseOrder} payloadOutbounPurchase 
 * @returns {PlantMaterial[]} listPlantMaterial
 */
function _getListMaterialPlantFromPayload(payloadOutbounPurchase) {
  const listMaterialPlant = []
  payloadOutbounPurchase.items.forEach(item => {
    listMaterialPlant.push({
      material: formatValueMaterial(item.Material),
      plant: item.PlantsOrigin
    })
  })
  return listMaterialPlant
}

/**
 * 
 * @param {OutboundPurchaseOrder} payloadOutbounPurchase 
 * @returns {PlantMaterial[]} listPlantMaterial
 */
function _getListMaterialSupplierFromPayload(payloadOutbounPurchase) {
  const listMaterialPlant = []
  payloadOutbounPurchase.items.forEach(item => {
    listMaterialPlant.push({
      material: formatValueMaterial(item.Material),
      supplier: item.PlantDestination
    })
  })
  return listMaterialPlant
}

function formatValueMaterial(value) {
  if (isNaN(parseInt(value)) && typeof parseInt(value) === 'number') {
    return parseInt(value).toString().padStart(ApplicationEnvironment.MaterialLength, '0');
  }
  return value;
}

function formatFromDateSapToDateObject(date) {
  const year = date.substring(0, 4)
  const month = date.substring(4, 6)
  const day = date.substring(6, 8)

  return new Date(`${year}-${month}-${day}`)
}

function formatFromDateObjectToDateSap(date) {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${year}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`
}


function generateDestination() {
  try {
    // Generate destination kyma
    if (process.env.NODE_ENV === 'production') {
      let authentication = JSON.parse(process.env.S4HANA);

      const serviceBindings = xsenv.getServices({
        myConnectivity: { tag: 'connectivity' },
      });

      const connectivity = serviceBindings.myConnectivity;

      // Set Connectivity
      authentication.proxyConfiguration = {
        host: connectivity.onpremise_proxy_host,
        port: connectivity.onpremise_proxy_http_port,
        protocol: 'http',
      };

      const destination = {
        name: 'S4HANA',
        url: authentication.url,
        username: authentication.username,
        password: authentication.password,
        proxyConfiguration: authentication.proxyConfiguration,
        forwardAuthToken: false
      };

      registerDestination(destination, { useCache: true });
    } else {
      const authenticationLocal = JSON.parse(process.env.S4HANALOCAL);

      const destinationLocal = {
        name: 'S4HANALOCAL',
        url: authenticationLocal.url,
        username: authenticationLocal.username,
        password: authenticationLocal.password,
        forwardAuthToken: false
      };

      registerDestination(destinationLocal, { useCache: true });
    }
  } catch (err) {
    console.log(err);
  }
}