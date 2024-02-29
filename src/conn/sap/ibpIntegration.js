const cds = require("@sap/cds")

/**
 * Represents a purchase order object with header and item details.
 * @typedef {Object} FactoryDate
 * @property {string} Idheader - The ID of the purchase order header.
 * @property {Array.<ItemFactoryDate>} items - An array of purchase order items.
 */

/**
 * @typedef {Object} ItemFactoryDate 
 * @property {string} items.Idheader - The ID of the purchase order item header.
 * @property {string} items.Datacompra - The purchase order date in ISO format.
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
 * @property {string} Datainicial - The initial date of the item.
 * @property {string} Idfabrica - The ID of the factory associated with the item.
 * @property {string} Diasfator - The number of days for the item.
 * @property {Date} Datafim - The final date of the item.
 */



class ibpIntegrationConn {
  #external

  #_connectToAPI = async () => {
    this.#external = await cds.connect.to('ZGWCA_IBPINTEGRATIONS_SRV');
  }

  onStartConnection = async () => {
    await this.#_connectToAPI();
  }

  /**
   * 
   * @param {FactoryDate} payload 
   * @returns {Promise<FactoryDate>} A promise that resolves to an array of FactoryDate objects.
   */
  calculateFactoryDate = async (payload) => {
    const path = `/HeaderDataFabricaSet`

    return await this.#external.send({
      method: 'POST',
      path: path,
      data: payload
    })
  }

  /**
   * 
   * @param {FatorDate} payload 
   * @returns {Promise<FatorDate>} A promise that resolves to an array of FactoryDate objects.
   */
  calculateDateFator = async (payload) => {
    const path = `/HeaderDataFatorSet`

    return await this.#external.send({
      method: 'POST',
      path: path,
      data: payload
    })
  }
}

module.exports = new ibpIntegrationConn()