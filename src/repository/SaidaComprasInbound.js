const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

class SaidaComprasInboundRepository {

  SaveAll = async (t_saida) => {
    return await _saveAll(t_saida)
  }

}

module.exports = new SaidaComprasInboundRepository()


async function _saveAll(t_saida) {

  const service = await cds.connect.to('db')
  const { SaidaComprasInbound } = service.entities

  try {
    return await service.run(INSERT.into(SaidaComprasInbound).entries(t_saida));

  } catch (err) {
    // Erro New Relic
    logger.error(`Erro ao criar a tabela SaidaComprasInbound no banco de dados: ${err.message}`)
  }

}