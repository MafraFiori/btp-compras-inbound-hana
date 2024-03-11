const ComprasInboundCall = require('./service/ComprasInbound') 
module.exports = (comprasInboundService) => {
  comprasInboundService.on("ComprasInboundCall", ComprasInboundCall.ComprasInboundCall);
};