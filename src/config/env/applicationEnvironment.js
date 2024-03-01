// Application Environment - Ambiente da aplicação - SAP (IBP)
 
const ApplicationEnvironment = {
    PackageSAP: 'ZCA_IBP_PROCESS',
    MandanteSAP: '500',   //process.env.MANDT_SAP,
    Nodetype: 'PL',
    verid: 'VSUB',  
    MaterialLength: 18, //process.env.MATERIAL_LENGTH,

    qtdeFixa: 'X',
    kfDestino: 'R',
    gsPstyp: ([0,3]),
    gsBstyp: (['B','F','K','L'])
  }
   
  module.exports = {
    ApplicationEnvironment
  }