
const comprasInboundService = require('./service/ComprasInbound')
const Compras = comprasInboundService.ComprasInboundCall();


/*
const ComprasInboundCall = require('./service/ComprasInbound') 
module.exports = (comprasInboundService) => {
  comprasInboundService.on("ComprasInboundCall", ComprasInboundCall.ComprasInboundCall);
};
*/