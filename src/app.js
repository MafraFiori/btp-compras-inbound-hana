const xsenv = require("@sap/xsenv")
const { registerDestination } = require('@sap-cloud-sdk/connectivity')
const oPlantRepository = require('./repository/plant')
 
const Compras = ComprasInbound();
 
class ComprasInbound {
 
  ComprasInbound = async () => {
    return await buscaComprasInbound()
  }
 
}
 
module.exports = new ComprasInbound()
 
/**
 * Private function of outboundPurchase
 * @param {OutboundPurchaseOrder} payloadOutbounPurchase
 */
 
async function buscaComprasInbound() {
 
  const listPlant =  await oPlantRepository.listAll(

    )


  if (listPlant){
    console.log(listPlant)
  }
}