
/**
 * An object containing data related to a purchase requisition.
 * @typedef {Object} PurchaseRequisitionData
 * @property {string} PurchaseRequisitionType - The type of the purchase requisition.
 * @property {Object} to_PurchaseReqnItem - An object containing an array of purchase requisition items.
 * @property {Array.<PurchaseRequisitionItem>} to_PurchaseReqnItem.results - An array of purchase requisition items.
 */

/**
 * @typedef {Object} PurchaseRequisitionItem
 * @property {string} PurchaseRequisitionItem - The ID of the purchase requisition item.
 * @property {string} PurchaseRequisitionType - The type of the purchase requisition.
 * @property {string} Material - The material of the purchase requisition item.
 * @property {string} DeliveryDate - The delivery date of the purchase requisition item.
 * @property {string} RequisitionerName - The name of the requisitioner.
 * @property {string} PurReqnOrigin - The origin of the purchase requisition.
 * @property {string} PurchasingDocumentItemCategory - The category of the purchasing document item.
 * @property {string} PurchasingOrganization - The purchasing organization.
 * @property {string} Plant - Plant
 * @property {string} FixedSupplier - Fixed Supplier
 * @property {string} Supplier - Supplier
 * @property {string} OrderedQuantity - Ordered Quantity  
 * @property {string} PurchaseContract - Purchase Contract
 * @property {string} PurchaseContractItem - Purchase Contract Item
 * @property {string} SupplyingPlant - Supplying Plant
 */

/**
 * Object containing data for outbound purchase order.
 * @typedef {Object} OutboundPurchaseOrder
 * @property {String} TimeProfileId - The ID of the time profile.
 * @property {String} TimeProfileLevel - The level of the time profile.
 * @property {String} RuleType - The type of the rule.
 * @property {String} JobID - The ID of the job.
 * @property {String} ValidateOrderFix - The validation order fix.
 * @property {Number} DaysInPast - The number of days in the past.
 * @property {Array.<ItemOutboundPurchaseOrder>} items - The array of items.
 */

/**
 * @typedef {Object} ItemOutboundPurchaseOrder
 * @property {String} Material - The material of the item.
 * @property {String} PlantDestination - The destination plant of the item.
 * @property {String} PlantsOrigin - The origin plant of the item.
 * @property {String} Date - The date of the item.
 * @property {Number} PlanningQuantityTotal - The total quantity of the item.
 * @property {Number} FixQuantity - The fix quantity of the item.
 * @property {Number} GenerateQuantity - The generate quantity of the item.
 */

/**
 * @typedef {Object} CalculateReceiptDate
 * @property {String} Idfabrica
 * @property {String} Prazodias
 * @property {Date} Datacompra
 * @property {Date} Datafinal
 * @property {String} Idheader
 */

/**
 * @typedef {Object} Parametros
 * @property {String} devclass
 * @property {String} param
 * @property {String} seq
 * @property {String} low
 */

/**
 * @typedef {Object} BstypPstyp
 * @property {String[]} listBstyp
 * @property {String[]} listPstyp
 */

/**
 * @typedef {Object} PlantMaterial
 * @property {String} material
 * @property {String} plant
 * @property {String} supplier
 */


/**
 * @typedef {Object} PlanoConsolidado
 * @property {String} matnr
 * @property {String} werks
 * @property {String} treg
 * @property {String} lifnr
 * @property {Number} quant_plan
 * @property {Number} quant_fixa
 * @property {Number} gerar_ordem
 * @property {Number} menge
 * @property {Date} dt_remessa
 * @property {String} perioddesc
 * @property {String} periodstartdate
 * @property {String} ekorg
 */

/**
 * @typedef {PlanoConsolidado} ErpFix
 */

/**
 * Represents a purchase order object with header and item details.
 * @typedef {Object} FactoryDate
 * @property {string} Idheader - The ID of the purchase order header.
 * @property {Array.<ItemFactoryDate>} items - An array of purchase order items.
 */

/**
 * @typedef {Object} ItemFactoryDate 
 * @property {string} items.Idheader - The ID of the purchase order item header.
 * @property {Date} items.Datacompra - The purchase order date in ISO format.
 * @property {string} items.Idfabrica - The ID of the factory.
 * @property {string} items.Prazodias - The number of days for delivery.
 */

/**
 * An object representing a factory and its items.
 * @typedef {Object} FatorDate
 * @property {string} Idfabrica - The ID of the factory.
 * @property {Array.<ItemFatorDate>} items - An array of items associated with the factory.
 */

/**
 * An object representing an item associated with a factory.
 * @typedef {Object} ItemFatorDate
 * @property {Date} Datainicial - The initial date of the item.
 * @property {string} Idfabrica - The ID of the factory associated with the item.
 * @property {Number} Diasfator - The number of days for the item.
 * @property {Date} Datafim - The final date of the item.
 */

/**
 * @typedef {Object} PurchasingSourceList
 * @property {String} matnr
 * @property {String} werks
 * @property {String} ebeln
 * @property {String} ebelp
 * @property {String} eortp
 * @property {String} lifnr
 */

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
 * @typedef {Object} GenericResult
 * @property {Boolean} error
 * @property {Object} document
 * @property {String} message
 */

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
 * @typedef {Object} PurchaseOrg
 * @property {String} werks
 * @property {String} ekorg
 */