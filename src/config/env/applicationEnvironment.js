// Application Environment - Ambiente da aplicação - SAP (IBP)
 
const ApplicationEnvironment = {
    PackageSAP: 'ZCA_IBP_PROCESS',
    MandanteSAP: '500',   //process.env.MANDT_SAP,
    Nodetype: 'PL',
    verid: 'VSUB',
    ParmFornec: 'ZIBP_BADI_FORNECEDOR',    
    MaterialLength: 18, //process.env.MATERIAL_LENGTH,

    gsMatnr: '',
    gsWerks: '',
    qtdeFixa: 'X',
    gsPstyp: ([0,3]),
    gsBstyp: (['B','F','K','L']),
    kfDestino: 'R'
  }
   
  module.exports = {
    ApplicationEnvironment
  }