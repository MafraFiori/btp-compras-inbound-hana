// Application Environment - Ambiente da aplicação - SAP (IBP)
 
const ApplicationEnvironment = {
    PackageSAP: 'ZIBP_BADI_FORNECEDORE',
    MandanteSAP: '500',   //process.env.MANDT_SAP,
    Nodetype: 'PL',
    ParmFornec: 'ZIBP_BADI_FORNECEDOR',    


    MaterialLength: process.env.MATERIAL_LENGTH,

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