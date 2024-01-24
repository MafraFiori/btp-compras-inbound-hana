const comprasInboundService = require('./service/process')

module.exports = (ibpintegration) => {
  ibpintegration.on("ComprasInbound", comprasInboundService.comprasInboundService)

}
