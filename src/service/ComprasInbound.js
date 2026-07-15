require('../util/jsdoc')
require('dotenv/config')

const logger = require('../util/logger')
const xsenv = require("@sap/xsenv")

const { registerDestination } = require('@sap-cloud-sdk/connectivity')
const { ApplicationEnvironment } = require('../config/env/applicationEnvironment')

const oParamsRepository = require('../repository/params')
const oTimeProfileRepository = require('../repository/timeProfile')
const oLocExtRepository = require('../repository/loc_ext')
const oMarcRepository = require('../repository/marc')
const oMarcExtRepository = require('../repository/marc_ext')
const oScheduleMaterialRepository = require('../repository/scheduleMaterial')
const oPurchaseRequisitionRepository = require('../repository/purchaseRequisition')
const oSupplyHeaderRepository = require('../repository/supplyHeader')
const oPlantRepository = require('../repository/plant')
const oComprasNewRepository = require('../repository/comprasnew')
const oSaidaComprasInboundRepository = require('../repository/SaidaComprasInbound')
const oDelSaidaComprasInboundRepository = require('../repository/DelSaidaComprasInbound')

const ibpIntegrationConn = require('../conn/sap/ibpIntegration')

let t_saida = []
let t_t001w, t_t001w_werks;
let listScheduleMaterialMDBS, listScheduleMaterialMDLA, listPurchaseRequisition, listsupplyHeader;
let listLifnrMDLA, listLifnrMDBS, listLifnrEBAN;
let listWerksMDLA, listWerksMDBS, listWerksEBAN;
let lv_udate = new Date();
let lv_data = ''


class ComprasInbound {
  ComprasInbound = async (req) => {
    await buscaComprasInbound(req.body)
  }
}
const claComprasInbound = new ComprasInbound();
module.exports = {
  claComprasInbound,
  ComprasInboundCall
}

async function ComprasInboundCall() {
  buscaComprasInbound();
}


/**
 * Private function of buscaComprasInbound
 * @param 
 */

async function buscaComprasInbound(payloadComprasInbound) {

  generateDestination()
  await ibpIntegrationConn.onStartConnection()

  let lvFator = 0;
  let fator = 0;
  let rData = new Date();
  let rDataConvert = new Date();
  let lYear, lMonth, lDay;
  let listFactoryDate = [];
  let ListComprasNew;
  let ListMarc;

  const gsFornecedores = await oParamsRepository.listAll('ZIBP_BADI_FORNECEDOR');

  let pParameters = await oParamsRepository.listAll('Z_IBP_TIMEPROFILEID');
  const pParmtpid = ('0000000000' + pParameters[0].low).slice(-10)

  pParameters = await oParamsRepository.listAll('Z_IBP_TIMEPROFILELEVEL');
  const pParmtplevel = ('0000000000' + pParameters[0].low).slice(-10)

  pParameters = await oParamsRepository.listAll('Z_IBP_MATNR');
  const ParamMatnr = pParameters

  pParameters = await oParamsRepository.listAll('Z_IBP_TWERKS');
  const ParamWerks = pParameters

  const LocExtAux = await oLocExtRepository.listAll(ParamWerks);
  const LocExt = vlNodetype(LocExtAux);

  pParameters = await oParamsRepository.listAll('Z_IBP_COMPRA_IN_BSTYP');
  const ParmBstyp = await formatValueBstyp(pParameters)

  pParameters = await oParamsRepository.listAll('Z_IBP_COMPRA_IN_BSTYP');
  const ParmPstyp = await formatValuePstyp(pParameters)

  const tTimePrf = await oTimeProfileRepository.findListByIdLevel(pParmtpid, pParmtplevel)

  const MarcExt = await oMarcExtRepository.listAll(LocExt, ParamMatnr);

  for (let i = 0; i < MarcExt.length; i++) {
    MarcExt[i].matnr = formatValueMaterial(MarcExt[i].matnr)
  }

  const tMDBSX = montaKeyMDBSX(MarcExt);
  const listMaterialPlant = montaKeyMatnrWerks(MarcExt, ParamMatnr);

  pParameters = await oParamsRepository.listAll('Z_IBP_IV_FACTOR');
  const pFactor = parseInt(pParameters[0].low)

  if (pFactor !== 99) {

    lvFator = pFactor;

    if (pFactor === 0) {
      lvFator = pFactor + 135;
    }

    if (pFactor === 60) {
      lvFator = pFactor + 120;
    }

    rData.setDate(rData.getDate() - lvFator)

    lYear = String(rData.getYear() + 1900)

    lMonth = rData.getMonth() + 1
    lMonth = ('00' + lMonth).slice(-2)

    lDay = rData.getDate()
    lDay = ('00' + lDay).slice(-2)

    rData = lYear + lMonth + lDay
    listFactoryDate = ([rData])

    if (pFactor === 0) {
      fator = 45;
    }


    // Function to reduce the same values in a object json
    rDataConvert.setDate(rDataConvert.getDate() - fator)

    lYear = String(rDataConvert.getYear() + 1900)

    lMonth = rDataConvert.getMonth() + 1
    lMonth = ('00' + lMonth).slice(-2)

    lDay = rDataConvert.getDate()
    lDay = ('00' + lDay).slice(-2)

    rDataConvert = lYear + lMonth + lDay
  }

  // Montagem saida para gravação
  t_saida = []
  let w_saida = []
  let lkfDestino = ' '

  for (let ikf = 0; ikf < 3; ikf++) {

    if (ikf === 0) {
      lkfDestino = 'P'
    }

    if (ikf === 1) {
      lkfDestino = 'R'
    }

    if (ikf === 2) {
      lkfDestino = 'T'
    }

    logger.info("Execução KF_Destino: ", lkfDestino)
    console.log("Execução KF_Destino: ", lkfDestino)

    if (lkfDestino != 'P') {
      listScheduleMaterialMDBS = await oScheduleMaterialRepository.findListByFilters(
        'MDBS',
        listMaterialPlant,
        ParmBstyp,
        listFactoryDate,
        ParmPstyp
      )

      logger.info("Registros lidos em MDBS: ", listScheduleMaterialMDBS.length)
      console.log("Registros lidos em MDBS: ", listScheduleMaterialMDBS.length)

      listScheduleMaterialMDLA = await oScheduleMaterialRepository.findListByFilters(
        'MDLA',
        listMaterialPlant,
        ParmBstyp,
        listFactoryDate,
        ParmPstyp
      )

      logger.info("Registros lidos em MDBS: ", listScheduleMaterialMDLA.length)
      console.log("Registros lidos em MDBS: ", listScheduleMaterialMDLA.length)

      listPurchaseRequisition = await oPurchaseRequisitionRepository.findListByFilters(
        lkfDestino,
        listMaterialPlant,
        listFactoryDate,
        ParmPstyp
      )

      logger.info("Registros lidos em EBAN: ", listPurchaseRequisition.length)
      console.log("Registros lidos em EBAN: ", listPurchaseRequisition.length)

      // Create tables with Lifnr 
      let listLifnr =
        montaKeyLifnr(listScheduleMaterialMDLA, '')
      listLifnrMDLA = await oPlantRepository.listAll(listLifnr);

      listLifnr = montaKeyLifnr(listScheduleMaterialMDBS, '')
      listLifnrMDBS = await oPlantRepository.listAll(listLifnr);

      listLifnr = montaKeyLifnr(listPurchaseRequisition, 'EBAN')
      listLifnrEBAN = await oPlantRepository.listAll(listLifnr);

      t_t001w = MontaListLifnr(listLifnrMDLA, listLifnrMDBS, listLifnrEBAN);

      // Create tables with Werks
      let listWerks = montaKeyWerks(listScheduleMaterialMDLA)
      listWerksMDLA = await oPlantRepository.listAll(listWerks);

      listWerks = montaKeyWerks(listScheduleMaterialMDBS)
      listWerksMDBS = await oPlantRepository.listAll(listWerks);

      listWerks = montaKeyWerks(listPurchaseRequisition)
      listWerksEBAN = await oPlantRepository.listAll(listWerks);

      t_t001w_werks = MontaListLifnr(listWerksMDLA, listWerksMDBS, listWerksEBAN);

    } else {
      listPurchaseRequisition = await oPurchaseRequisitionRepository.findListByFilters(
        lkfDestino,
        listMaterialPlant,
        listFactoryDate,
        ParmPstyp
      )

      listLifnr = montaKeyLifnr(listPurchaseRequisition, 'EBAN')
      const listLifnrEBAN = await oPlantRepository.listAll(listLifnr);
      t_t001w = MontaListLifnr(listLifnrMDLA, listLifnrMDBS, listLifnrEBAN);

      listWerks = montaKeyWerks(listPurchaseRequisition)
      const listWerksEBAN = await oPlantRepository.listAll(listWerks);
      t_t001w_werks = MontalistWerks(listWerksMDLA, listWerksMDBS, listWerksEBAN);

      listsupplyHeader = await oSupplyHeaderRepository.listAll(listPurchaseRequisition);
    }

    for (let i = 0; i < MarcExt.length; i++) {

      if (lkfDestino != 'P') {

        // Saida MDBS    
        let rLifnt = FindMDBS(MarcExt[i].matnr, MarcExt[i].locno, listScheduleMaterialMDBS)
        if (rLifnt == '') {
          continue
        }

        if (Findt_t001w(rLifnt.lifnr, t_t001w)) {
          continue
        }

        w_saida.sourceid = FindlistsupplyHeader(listsupplyHeader, rLifnt.matnr, rLifnt.verid)

        let lv_preriod = FindTimePRF(tTimePrf, rData)
        w_saida.periodenddate = lv_preriod[0]
        w_saida.webaz = rLifnt.webaz
        w_saida.perioddesc = lv_preriod[1]

        if (rLifnt.fixkz != '') {
          if (rLifnt.menge >= rLifnt.dabmg) {
            w_saida.fixamdbs = rLifnt.menge - rLifnt.dabmg
          } else {
            w_saida.fixamdbs = 0
          }

          if (rLifnt.meins != MarcExt[i].meins && rLifnt.umrez != 0 && rLifnt.umren != 0) {
            w_saida.fixamdbs = w_saida.fixamdbs * (rLifnt.umrez / rLifnt.umren)
          }

          w_saida.naofixamdbs = 0

        } else {

          w_saida.naofixamdbs = rLifnt.menge - rLifnt.dabmg

          if (rLifnt.meins != MarcExt[i].meins && rLifnt.umrez != 0 && rLifnt.umren != 0) {
            w_saida.naofixamdbs = w_saida.fixamdbs * (rLifnt.umrez / rLifnt.umren)
          }

          w_saida.fixamdbs = 0

        }

        w_saida.matnr = rLifnt.matnr
        w_saida.werks = rLifnt.werks
        w_saida.kfDestino = lkfDestino
        w_saida.lifnr = FindLifnr(rLifnt.lifnr, gsFornecedores)

        w_saida.fixatotal = w_saida.fixamdbs

        if (ApplicationEnvironment.qtdeFixa === 'X') {
          if (w_saida.fixatotal === 0) {
            continue
          }
        } else {

          if (w_saida.fixatotal === 0 &&
            w_saida.naofixamdbs === 0 &&
            w_saida.naofixaeban === 0) {
            continue
          }
        }

        if (lkfDestino === 'R' || lkfDestino === 'T') {
          ListComprasNew = await oComprasNewRepository.listAll(w_saida.matnr, w_saida.werks, '1')

          if (ListComprasNew.length > 0) {
            ListMarc = await oMarcRepository.listAll(w_saida.matnr, w_saida.werks)

            if (ListMarc[0].sobsl === 'ZW' || ListMarc[0].sobsl === 'ZP') {
              w_saida.fonteAnonima = BuscaComprasNew(ListComprasNew, w_saida.matnr, w_saida.werks, w_saida.lifnr, lkfDestino)
            }
          }
        }

        t_saida.push({
          periodenddate: w_saida.periodenddate,
          perioddesc: w_saida.perioddesc,
          sourceid: w_saida.sourceid,
          fixamdbs: w_saida.fixamdbs,
          naofixamdbs: w_saida.naofixamdbs,
          fixamdla: 0,
          naofixamdla: 0,
          fixaeban: 0,
          naofixaeban: 0,
          fixatotal: w_saida.fixatotal,
          matnr: w_saida.matnr,
          werks: w_saida.werks,
          lifnr: w_saida.lifnr,
          kfDestino: w_saida.kfDestino,
          webaz: w_saida.webaz
        })


        // Saida MDLA
        rLifnt = FindMDBS(MarcExt[i].matnr, MarcExt[i].locno, listScheduleMaterialMDLA)
        if (rLifnt == '') {
          continue
        }

        if (Findt_t001w(rLifnt.lifnr, t_t001w)) {
          continue
        }

        w_saida.sourceid = FindlistsupplyHeader(listsupplyHeader, rLifnt.matnr, rLifnt.verid)

        lv_preriod = FindTimePRF(tTimePrf, rData)
        w_saida.periodenddate = lv_preriod[0]
        w_saida.webaz = rLifnt.webaz
        w_saida.perioddesc = lv_preriod[1]

        // Incluir a função de validação de data de recebimento para o campo rData


        if (rLifnt.menge >= rLifnt.dabmg) {
          w_saida.fixamdla = rLifnt.menge - rLifnt.dabmg
        } else {
          w_saida.fixamdla = 0
        }

        if (rLifnt.meins != MarcExt[i].meins && rLifnt.umrez != 0 && rLifnt.umren != 0) {
          w_saida.fixamdla = w_saida.fixamdla * (rLifnt.umrez / rLifnt.umren)
        }

        w_saida.naofixamdla = 0

        w_saida.matnr = rLifnt.matnr
        w_saida.werks = rLifnt.werks

        w_saida.lifnr = FindLifnr(rLifnt.lifnr, gsFornecedores)

        w_saida.fixatotal = w_saida.fixamdla

        if (ApplicationEnvironment.qtdeFixa === 'X') {
          if (w_saida.fixatotal === 0) {
            continue
          }
        } else {

          if (w_saida.fixatotal === 0 &&
            w_saida.naofixamdbs === 0 &&
            w_saida.naofixaeban === 0) {
            continue
          }
        }

        if (lkfDestino === 'R' || lkfDestino === 'T') {
          ListComprasNew = await oComprasNewRepository.listAll(w_saida.matnr, w_saida.werks, '1')

          if (ListComprasNew.length > 0) {
            ListMarc = await oMarcRepository.listAll(w_saida.matnr, w_saida.werks)

            if (ListMarc[0].sobsl === 'ZW' || ListMarc[0].sobsl === 'ZP') {
              w_saida.fonteAnonima = BuscaComprasNew(ListComprasNew, w_saida.matnr, w_saida.werks, w_saida.lifnr, lkfDestino)
            }
          }
        }

        t_saida.push({
          periodenddate: w_saida.periodenddate,
          perioddesc: w_saida.perioddesc,
          sourceid: w_saida.sourceid,
          fixamdbs: 0,
          naofixamdbs: 0,
          fixamdla: w_saida.fixamdla,
          naofixamdla: w_saida.naofixamdla,
          fixaeban: 0,
          naofixaeban: 0,
          fixatotal: w_saida.fixatotal,
          matnr: w_saida.matnr,
          werks: w_saida.werks,
          lifnr: w_saida.lifnr,
          kfDestino: w_saida.kfDestino,
          webaz: w_saida.webaz
        })
      }

      // Saida EBAN
      rLifnt = FindMDBS(MarcExt[i].matnr, MarcExt[i].locno, listPurchaseRequisition)
      if (rLifnt == '') {
        continue
      }

      w_saida.sourceid = FindlistsupplyHeader(listsupplyHeader, rLifnt.matnr, rLifnt.verid)

      if (rLifnt.lifnr != '') {
        if (Findt_t001w(rLifnt.lifnr, t_t001w)) {
          continue
        }
      } else {

        if (rLifnt.flief != '') {
          if (Findt_t001w(rLifnt.flief, t_t001w)) {
            continue
          }
        }
      }

      lv_preriod = FindTimePRF(tTimePrf, rData)
      w_saida.periodenddate = lv_preriod[0]
      w_saida.webaz = rLifnt.webaz
      w_saida.perioddesc = lv_preriod[1]
      w_saida.kfDestino = lkfDestino

      if (rLifnt.fixkz !== '') {
        w_saida.fixaeban = parseFloat(rLifnt.menge)
        w_saida.naofixaeban = 0
      } else {
        w_saida.fixaeban = 0
        w_saida.naofixaeban = rLifnt.menge
      }

      w_saida.matnr = rLifnt.matnr
      w_saida.werks = rLifnt.werks

      w_saida.lifnr = FindLifnr(rLifnt.lifnr, gsFornecedores)

      w_saida.fixatotal = w_saida.fixaeban

      if (ApplicationEnvironment.qtdeFixa === 'X') {
        if (w_saida.fixatotal === 0) {
          continue
        }
      } else {

        if (w_saida.fixatotal === 0 &&
          w_saida.naofixamdbs === 0 &&
          w_saida.naofixaeban === 0) {
          continue
        }
      }

      if (lkfDestino === 'R' || lkfDestino === 'T') {
        ListComprasNew = await oComprasNewRepository.listAll(w_saida.matnr, w_saida.werks, '1')

        if (ListComprasNew.length > 0) {
          ListMarc = await oMarcRepository.listAll(w_saida.matnr, w_saida.werks)

          if (ListMarc[0].sobsl === 'ZW' || ListMarc[0].sobsl === 'ZP') {
            w_saida.fonteAnonima = BuscaComprasNew(ListComprasNew, w_saida.matnr, w_saida.werks, w_saida.lifnr, lkfDestino)
          }
        }
      }

      t_saida.push({
        periodenddate: w_saida.periodenddate,
        perioddesc: w_saida.perioddesc,
        sourceid: w_saida.sourceid,
        fixamdbs: 0,
        naofixamdbs: 0,
        fixamdla: 0,
        naofixamdla: 0,
        fixaeban: w_saida.fixaeban,
        naofixaeban: w_saida.naofixaeban,
        fixatotal: w_saida.naofixaeban,
        matnr: w_saida.matnr,
        werks: w_saida.werks,
        lifnr: w_saida.lifnr,
        kfDestino: w_saida.kfDestino,
        webaz: w_saida.webaz
      })
    }
  }

  receipDate(t_saida)

  const DeleteAll = await oDelSaidaComprasInboundRepository.DeleteAll(t_saida);

  if (t_saida.length > 0) {
    t_saida = ConsolidaSaida(t_saida);
    const SaveAll = await oSaidaComprasInboundRepository.SaveAll(t_saida);
  }

  logger.info("Final de Execução")
  console.log("Final de Execução")

}


/**
 * Functions belows are used to help the main function.
 */
/**
 * Private function of montaKeyMDBSX
 * @param MarcExt
 */

function montaKeyMDBSX(MarcExt) {
  let KeyMDBSX = []

  for (let i = 0; i < MarcExt.length; i++) {
    KeyMDBSX.push({
      matnr: MarcExt[i].matnr,
      locno: MarcExt[i].locno
    })
  }
  return KeyMDBSX
}

function montaKeyLifnr(listScheduleMaterialMDLA, table) {
  let KeyLifnr = []

  for (let i = 0; i < listScheduleMaterialMDLA.length; i++) {
    if (!KeyLifnr.includes(listScheduleMaterialMDLA[i].lifnr)) {
      KeyLifnr.push(
        listScheduleMaterialMDLA[i].lifnr
      )
    }

    if (table === 'EBAN') {
      if (!KeyLifnr.includes(listScheduleMaterialMDLA[i].flief)) {
        KeyLifnr.push(
          listScheduleMaterialMDLA[i].flief
        )
      }
    }
  }
  return KeyLifnr
}

function montaKeyWerks(listTables) {
  let KeyWerks = []

  for (let i = 0; i < listTables.length; i++) {

    if (!KeyWerks.includes(listTables[i].werks)) {
      KeyWerks.push(
        listTables[i].werks
      )
    }
  }
  return KeyWerks
}

function montaKeyMatnrWerks(MarcExt, ParamMatnr) {
  let KeyMatnrWerks = []

  if (ParamMatnr[0].low === '') {
    for (let i = 0; i < MarcExt.length; i++) {
      KeyMatnrWerks.push({
        material: MarcExt[i].matnr,
        plant: MarcExt[i].locno
      })
    }
  } else {

    for (let c = 0; i < ParamMatnr.length; c++) {

      for (let i = 0; i < MarcExt.length; i++) {

        if (MarcExt[i].matnr === ParamMatnr[c].matnr) {
          KeyMatnrWerks.push({
            material: MarcExt[i].matnr,
            plant: MarcExt[i].locno
          })

        }
      }
    }
  }
  return KeyMatnrWerks
}

function MontaListLifnr(listLifnrMDLA, listLifnrMDBS, listLifnrEBAN) {
  let t_t001w = []

  if (listLifnrMDLA) {
    for (let i = 0; i < listLifnrMDLA.length; i++) {
      if (!t_t001w.includes(listLifnrMDLA[i].lifnr)) {
        t_t001w.push(
          listLifnrMDLA[i].lifnr
        )
      }
    }
  }

  if (listLifnrMDBS) {
    for (let i = 0; i < listLifnrMDBS.length; i++) {
      if (!t_t001w.includes(listLifnrMDBS[i].lifnr)) {
        t_t001w.push(
          listLifnrMDBS[i].lifnr
        )
      }
    }
  }

  if (listLifnrEBAN) {
    for (let i = 0; i < listLifnrEBAN.length; i++) {
      if (!t_t001w.includes(listLifnrEBAN[i].lifnr)) {
        t_t001w.push(
          listLifnrEBAN[i].lifnr
        )
      }
    }
  }

  return t_t001w
}


function MontalistWerks(listWerksMDLA, listWerksMDBS, listWerksEBAN) {
  t_t001w_werks = []

  if (listWerksMDLA) {
    for (let i = 0; i < listWerksMDLA.length; i++) {
      if (!t_t001w_werks.includes(listWerksMDLA[i].lifnr)) {
        t_t001w_werks.push(
          listWerksMDLA[i].lifnr
        )
      }
    }
  }

  if (listWerksMDBS) {
    for (let i = 0; i < listWerksMDBS.length; i++) {
      if (!t_t001w_werks.includes(listWerksMDBS[i].lifnr)) {
        t_t001w_werks.push(
          listWerksMDBS[i].lifnr
        )
      }
    }
  }

  if (listWerksEBAN) {
    for (let i = 0; i < listWerksEBAN.length; i++) {
      if (!t_t001w_werks.includes(listWerksEBAN[i].lifnr)) {
        t_t001w_werks.push(
          listWerksEBAN[i].lifnr
        )
      }
    }
  }
  return t_t001w_werks
}

function FindMarcExt(pmatnr, plocno, MarcExt) {

  for (let i = 0; i < MarcExt.length; i++) {
    if (MarcExt[i].matnr === pmatnr &&
      MarcExt[i].locno === plocno) {
      return (MarcExt[i])
    }
  }
  return ''
}

function FindMDBS(pmatnr, plocno, listScheduleMaterialMDBS) {

  for (let i = 0; i < listScheduleMaterialMDBS.length; i++) {
    if (listScheduleMaterialMDBS[i].matnr === pmatnr &&
      listScheduleMaterialMDBS[i].werks === plocno) {
      return (listScheduleMaterialMDBS[i])
    }
  }
  return ''
}

function Findt_t001w(rLifnt, t_t001w) {
  for (let i = 0; i < t_t001w.length; i++) {
    if (t_t001w[i] === rLifnt) {
      return true
    }
  }
  return false
}

function FindTimePRF(tTimePrf, lv_data) {
  let t_period = [];
  for (let i = 0; i < tTimePrf.length; i++) {
    if (tTimePrf[i].periodstartdate <= lv_data && tTimePrf[i].periodenddate >= lv_data) {
      t_period = [tTimePrf[i].periodenddate, tTimePrf[i].perioddesc]
      return (t_period)
    }
  }
  return false
}

function FindLifnr(plifnr, gsFornecedores) {
  for (let i = 0; i < gsFornecedores.length; i++) {
    if (gsFornecedores[i].low === plifnr) {
      return (plifnr)
    }
  }
  return ''
}

function FindlistsupplyHeader(listsupplyHeader, matnr, verid, werks) {
  if (listsupplyHeader) {
    for (let i = 0; i < listsupplyHeader.length; i++) {
      if (listsupplyHeader[i].matnr == matnr &&
        listsupplyHeader[i].verid == verid &&
        listsupplyHeader[i].pp_sos_id == werks) {
        return (pp_sos_id)
      }
    }
  }
  return ''
}

function ConsolidaSaida(t_saida) {

  let lv_count = 0;
  let t_saida_c = [];

  for (let i = 0; i < t_saida.length; i++) {

    if (t_saida[i].kfDestino == 'R' || t_saida[i].kfDestino === 'T') {
      if (t_saida[i].lifnr === '') {
        continue
      }
    }

    if (t_saida_c.length === 0) {
      t_saida_c.push(t_saida[i])
    } else {

      lv_count = 0

      for (let j = 0; j < t_saida_c.length; j++) {

        if (t_saida_c[j].matnr === t_saida[i].matnr &&
          t_saida_c[j].werks === t_saida[i].werks &&
          t_saida_c[j].lifnr === t_saida[i].lifnr &&
          t_saida_c[j].periodenddate === t_saida[i].periodenddate &&
          t_saida_c[j].perioddesc === t_saida[i].perioddesc) {

          t_saida_c[j].fixamdbs = t_saida_c[j].fixamdbs + t_saida[i].fixamdbs
          t_saida_c[j].fixamdla = t_saida_c[j].fixamdla + t_saida[i].fixamdla
          t_saida_c[j].fixaeban = t_saida_c[j].fixaeban + t_saida[i].fixaeban
          t_saida_c[j].fixatotal = t_saida_c[j].fixamdbs + t_saida_c[j].fixamdla + t_saida_c[j].fixaeban

          t_saida_c[j].naofixamdbs = t_saida_c[j].naofixamdbs + t_saida[i].naofixamdbs
          t_saida_c[j].naofixamdla = t_saida_c[j].naofixamdla + t_saida[i].naofixamdla
          t_saida_c[j].naofixaeban = t_saida_c[j].naofixaeban + t_saida[i].naofixaeban

          lv_count = lv_count + 1
        }
      }
      if (lv_count === 0) {
        t_saida_c.push(t_saida[i])
      }
    }
  }

  return t_saida_c
}

function generateDestination() {
  try {
    // Generate destination kyma
    if (process.env.NODE_ENV === 'production') {
      let authentication = JSON.parse(process.env.S4HANA);

      const serviceBindings = xsenv.getServices({
        myConnectivity: { tag: 'connectivity' },
      });

      const connectivity = serviceBindings.myConnectivity;

      // Set Connectivity
      authentication.proxyConfiguration = {
        host: connectivity.onpremise_proxy_host,
        port: connectivity.onpremise_proxy_http_port,
        protocol: 'http',
      };

      const destination = {
        name: 'S4HANA',
        url: authentication.url,
        username: authentication.username,
        password: authentication.password,
        proxyConfiguration: authentication.proxyConfiguration,
        forwardAuthToken: false
      };

      registerDestination(destination, { useCache: true });
    } else {
      const authenticationLocal = (process.env.S4HANA_IBP);
      const myauthentication = authenticationLocal.split('"');

      const destinationLocal = {
        name: 'S4HANA_IBP',
        url: myauthentication[13],
        username: myauthentication[3],
        password: myauthentication[7],
        forwardAuthToken: false
      };

      registerDestination(destinationLocal, { useCache: true });
    }
  } catch (err) {
    console.log(err);
  }
}

async function _listCalculateReceiptDate(listCalculateReceiptDate) {
  /**
   * @type {FactoryDate}
   */
  let payloadFactoryDate = {}
  payloadFactoryDate.Idheader = 'X'
  payloadFactoryDate.items = listCalculateReceiptDate
  const result = await ibpIntegrationConn.calculateFactoryDate(payloadFactoryDate)

  if (!result) {
    return listCalculateReceiptDate
  } else {
    return result.items
  }
}

function formatFromDateSapToDateObject(date) {
  const year = date.substring(0, 4)
  const month = date.substring(4, 6)
  const day = date.substring(6, 8)

  return new Date(`${year}-${month}-${day}`)
}

function formatValueMaterial(value) {
  if (value.indexOf('.') == -1) {
    return parseInt(value).toString().padStart(ApplicationEnvironment.MaterialLength, '0');
  }
  return value;
}

function formatValuePstyp(pParameters) {
  let tPstyp = []

  if (pParameters[0].low === '') {
    return ApplicationEnvironment.gsPstyp
  }

  for (let i = 0; i < pParameters.length; i++) {
    tPstyp.push(
      pParameters[i].low
    )
  }
  return tPstyp
}

function formatValueBstyp(pParameters) {
  let tBstyp = []

  if (pParameters[0].low === '') {
    return ApplicationEnvironment.gsBstyp
  }

  for (let i = 0; i < pParameters.length; i++) {
    tBstyp.push(
      pParameters[i].low
    )
  }
  return tBstyp
}

function vlNodetype(LocExt) {
  let LocExtaux = []
  for (let i = 0; i < LocExt.length; i++) {
    if (LocExt[i].nodetype === ApplicationEnvironment.Nodetype) {
      LocExtaux.push(
        LocExt[i]
      )
    }
  }
  return LocExtaux
}

function BuscaComprasNew(ListComprasNew, matnr, werks, lifnr, kfDestino) {

  let fntAnomima = 'X'

  for (let i = 0; i < ListComprasNew.length; i++) {

    if (kfDestino === 'R') {
      if (ListComprasNew[i].prdid === matnr &&
        ListComprasNew[i].locid === werks &&
        ListComprasNew[i].sourcetype === 'U' &&
        ListComprasNew[i].loekz === ' ' &&
        ListComprasNew[i].zeordlifnr === 'SIM' &&
        ListComprasNew[i].notkz === ' ') {
        fntAnomima = ' '
      }
    }

    if (kfDestino === 'T') {
      if (ListComprasNew[i].prdid === matnr &&
        ListComprasNew[i].locid === werks &&
        ListComprasNew[i].lifnr === lifnr &&
        ListComprasNew[i].sourcetype === 'P' &&
        ListComprasNew[i].loekz === ' ' &&
        ListComprasNew[i].zeordlifnr === 'SIM' &&
        ListComprasNew[i].notkz === ' ') {
        fntAnomima = ' '
      }
    }
  }
  return fntAnomima
}

function receipDate(t_Saida) {

  let calculoReceiptDate = []
  let t_saidaAux = []
  let t_perioddate = []
  let lv_regs = 0

  for (let i = 0; i < t_saida.length; i++) {
    for (let j = 0; j < t_perioddate.length; j++) {
      if (t_perioddate[j].Datacompra === t_saida[i].periodenddate) {
        lv_regs = lv_regs + 1
      }
    }
    if (lv_regs === 0) {
      t_perioddate.push({
        Datacompra: t_saida[i].periodenddate,
        Datacompra_new: t_saida[i].periodenddate_new
      })
    }

    lv_regs = 0
  }

  for (let i = 0; i < t_perioddate.length; i++) {
    calculoReceiptDate.push({
      Datacompra: t_perioddate[i].Datacompra,
      Idfabrica: 'BR',
      Prazodias: t_saida[i].webaz,
      Datafinal: undefined,
      Idheader: 'X'
    })

    t_saidaAux.push({
      periodenddate: t_saida[i].periodenddate,
      perioddesc: t_saida[i].perioddesc,
      sourceid: t_saida[i].sourceid,
      fixamdbs: t_saida[i].fixamdbs,
      naofixamdbs: t_saida[i].naofixamdbs,
      fixamdla: t_saida[i].fixamdla,
      naofixamdla: t_saida[i].naofixamdla,
      fixaeban: t_saida[i].fixaeban,
      naofixaeban: t_saida[i].naofixaeban,
      fixatotal: t_saida[i].naofixaeban,
      matnr: t_saida[i].matnr,
      werks: t_saida[i].werks,
      lifnr: t_saida[i].lifnr,
      kfDestino: t_saida[i].kfDestino
    })
  }

  t_saida = t_saidaAux

  let listCalculateReceiptDate = []
  listCalculateReceiptDate.push(calculoReceiptDate)

  // Function to reduce the same values in a object json
  listCalculateReceiptDate = listCalculateReceiptDate
    .map(e => JSON.stringify(e))
    .reduce((acc, cur) => (acc.includes(cur) || acc.push(cur), acc), [])
    .map(e => {
      let json = JSON.parse(e)
      json.Datacompra = new Date(json.Datacompra)
      return json
    });

  listCalculateReceiptDate = _listCalculateReceiptDate(listCalculateReceiptDate)

  if (listCalculateReceiptDate[0]) {

    for (let i = 0; i < t_saida.length; i++) {
      for (let j = 0; i < listCalculateReceiptDate.length; j++) {
        let lDateRec = listCalculateReceiptDate[j].Datacompra.replaceAll('/', '')
        lDateRec = new Date(parseInt(lDateRec.substr(5, 13)))
        lYear = lDateRec.getFullYear()
        lYear = ('0000' + lYear).slice(-4)
        lMonth = lDateRec.getMonth() + 1
        lMonth = ('00' + lMonth).slice(-2)
        lDay = lDateRec.getDate()
        lDay = ('00' + lDay).slice(-2)

        t_saida.periodenddate = lDateRec
      }
    }
  }

  return t_Saida
}