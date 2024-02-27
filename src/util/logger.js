const winston = require('winston')
const nrWinstonEnricher = require('@newrelic/winston-enricher')
const newrelicFormatter = nrWinstonEnricher(winston)
const additionalInfo = {
  lifecycle: 'experimental',
  type: 'service',
  team: 's4-hana',
  system: 's4-tech',
  domain: 'demanda-abastecimento'
}

const logger = winston.createLogger({
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
      format: winston.format.combine(
        winston.format.label({ label: JSON.stringify(additionalInfo) }),
        newrelicFormatter()
      ),
      level: process.env.LOG_LEVEL_ENABLED || 'error'
    })
  ]
})

module.exports = logger
