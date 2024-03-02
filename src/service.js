const comprasInboundService = require('./service/ComprasInbound')
 
/*module.exports = (ComprasInboundService) => {
    ComprasInboundService.on("ComprasInbound", comprasInboundService.ComprasInboundCall())
 
}
*/

module.exports = (playProcess)
function playProcess(oEvent){
  if(oEvent.name == 'comprasInboundService'){
    comprasInboundService.ComprasInboundCall()
  }
}