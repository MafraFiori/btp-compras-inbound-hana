const cds = require("@sap/cds")
const logger = require('../util/logger');
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

/**
 * @typedef {Object} Compras New 
 * @property {String} werks
 * @property {String} matnr
 */

/**
 * Repository for managing Compras New data.
 */
class ComprasNewRepository {

    listAll = async (matnr, werks, logica) => {
        return await _listAll(matnr, werks, logica)
    }
}

module.exports = new ComprasNewRepository()

/**
 * Funções Privadas
 */

async function _listAll(matnr, werks, logica) {
    const service = await cds.connect.to('db')
    const { COMPRANEW } = service.entities

    try {
        const cqlSelect = cds.parse.cql(
            `SELECT
                prdid,              
                locid,               
                sourceid,        
                sourcetype,      
                pminlotsize,     
                outputefficient, 
                prounding,       
                lifnr,           
                pleadtime,       
                pleadtime2,      
                pratio,          
                notkz,           
                origem,          
                zmkalverid,      
                zmkalstlal,      
                zmkalstlan,      
                zmkalalnal,      
                mkal_de,         
                mkal_ate,        
                zplkoverwe,      
                zplkostatu,      
                zsosrec,         
                zeinainfnr,      
                zinfotx,         
                zeineverid,      
                zeordlifnr,      
                zeordfebel,      
                loekz,           
                lof,             
                lof_de,          
                lof_ate,        
                outra_lof,       
                esokz,           
                planejador,      
                comprador,       
                status,          
                tipo_mat,        
                zpesosproducao,  
                tratio,          
                zeordautet 
                FROM ${COMPRANEW.name} 
                WHERE prdid = '${matnr}'
                  AND locid = '${werks}'
                  AND logica = '${logica}'`
        )

        return await service.run(cqlSelect);

    } catch (err) {
        // Erro New Relic
        logger.error(`Erro ao buscar a tabela Compras New no banco de dados: ${err.message}`)
    }
}