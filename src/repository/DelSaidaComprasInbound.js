const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class DelSaidaComprasInboundRepository {

  DeleteAll = async (t_saida) => {
    return await _deleteAll(t_saida)
  }

}

module.exports = new DelSaidaComprasInboundRepository()

async function _deleteAll(st_saida) {

  const service = await cds.connect.to('db')
  const { SaidaComprasInbound } = service.entities

  try {
    return await service.run(DELETE.from(SaidaComprasInbound).where({
      werks: 'I004'
    }));

  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao eliminar a tabela SaidaComprasInbound no banco de dados: ${err.message}`)
  }
}