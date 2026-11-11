const cards = document.querySelectorAll('.card');
const qntPecas = cards.length;

let mensagem;
if (qntPecas == 0) {
    mensagem = 'Nenhuma peça disponível na loja ainda';
}
else if (qntPecas == 1) {
    mensagem = '1 peça disponível na loja';
}
else {
    mensagem = `${qntPecas} peças disponíveis na loja`;
}

if (document.querySelector('#contador')) {
    document.querySelector('#contador').textContent = mensagem;
}

let cotacaoDolar = 5.40;

const valShortAzul = 199.90;
const valShortPreto = 189.90;
const valShortsDisturb = 265.90;
const valShortsSBLogo = 89.90;

const valCalcaNylon = 219.90;
const valCalcaJogger = 119.90;
const valCalcaBarraCrew = 335.93;
const valCalcaTakeOff = 99.90;
const valCalcaTupode = 184.90;

const valCamisaSufgang = 109.90;
const valCamisetaSnakeskin = 129.90;
const valCamisetaNoFuture = 49.90;
const valCamisetaPalla = 149.90;
const valCamisetaMugshot = 139.90;
const valCamisetaJetSet = 49.90;
const valCamisetaNotBeDestroyed = 149.90;
const valCamisetaScarface = 189.90;
const valCamisetaPeaceOff = 79.70;
const valCamisetaPeacePreta = 79.70;

const valJaquetaDisturb = 349.90;
const valJaquetaQuadro = 399.90;
const valMoletomCaptive = 349.90;
const valMoletomJetSet = 99.90;
const valMoletomStreetCats = 99.90;
const valMoletomSufgang = 249.90;

function atualizarPrecos() {
    // Se estiver na página inicial (index.html)
    if (document.getElementById("valShortAzul")) {
        document.getElementById("valShortAzul").textContent = `BRL ${valShortAzul.toFixed(2)}`;
        document.getElementById("usdShortAzul").textContent = `USD ${(valShortAzul / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valShortPreto").textContent = `BRL ${valShortPreto.toFixed(2)}`;
        document.getElementById("usdShortPreto").textContent = `USD ${(valShortPreto / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valShortsDisturb").textContent = `BRL ${valShortsDisturb.toFixed(2)}`;
        document.getElementById("usdShortsDisturb").textContent = `USD ${(valShortsDisturb / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valShortsSBLogo").textContent = `BRL ${valShortsSBLogo.toFixed(2)}`;
        document.getElementById("usdShortsSBLogo").textContent = `USD ${(valShortsSBLogo / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCalcaNylon").textContent = `BRL ${valCalcaNylon.toFixed(2)}`;
        document.getElementById("usdCalcaNylon").textContent = `USD ${(valCalcaNylon / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCalcaJogger").textContent = `BRL ${valCalcaJogger.toFixed(2)}`;
        document.getElementById("usdCalcaJogger").textContent = `USD ${(valCalcaJogger / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCalcaBarraCrew").textContent = `BRL ${valCalcaBarraCrew.toFixed(2)}`;
        document.getElementById("usdCalcaBarraCrew").textContent = `USD ${(valCalcaBarraCrew / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCalcaTakeOff").textContent = `BRL ${valCalcaTakeOff.toFixed(2)}`;
        document.getElementById("usdCalcaTakeOff").textContent = `USD ${(valCalcaTakeOff / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCalcaTupode").textContent = `BRL ${valCalcaTupode.toFixed(2)}`;
        document.getElementById("usdCalcaTupode").textContent = `USD ${(valCalcaTupode / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisaSufgang").textContent = `BRL ${valCamisaSufgang.toFixed(2)}`;
        document.getElementById("usdCamisaSufgang").textContent = `USD ${(valCamisaSufgang / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaSnakeskin").textContent = `BRL ${valCamisetaSnakeskin.toFixed(2)}`;
        document.getElementById("usdCamisetaSnakeskin").textContent = `USD ${(valCamisetaSnakeskin / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaNoFuture").textContent = `BRL ${valCamisetaNoFuture.toFixed(2)}`;
        document.getElementById("usdCamisetaNoFuture").textContent = `USD ${(valCamisetaNoFuture / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaPalla").textContent = `BRL ${valCamisetaPalla.toFixed(2)}`;
        document.getElementById("usdCamisetaPalla").textContent = `USD ${(valCamisetaPalla / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaMugshot").textContent = `BRL ${valCamisetaMugshot.toFixed(2)}`;
        document.getElementById("usdCamisetaMugshot").textContent = `USD ${(valCamisetaMugshot / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaJetSet").textContent = `BRL ${valCamisetaJetSet.toFixed(2)}`;
        document.getElementById("usdCamisetaJetSet").textContent = `USD ${(valCamisetaJetSet / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaNotBeDestroyed").textContent = `BRL ${valCamisetaNotBeDestroyed.toFixed(2)}`;
        document.getElementById("usdCamisetaNotBeDestroyed").textContent = `USD ${(valCamisetaNotBeDestroyed / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaScarface").textContent = `BRL ${valCamisetaScarface.toFixed(2)}`;
        document.getElementById("usdCamisetaScarface").textContent = `USD ${(valCamisetaScarface / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaPeaceOff").textContent = `BRL ${valCamisetaPeaceOff.toFixed(2)}`;
        document.getElementById("usdCamisetaPeaceOff").textContent = `USD ${(valCamisetaPeaceOff / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valCamisetaPeacePreta").textContent = `BRL ${valCamisetaPeacePreta.toFixed(2)}`;
        document.getElementById("usdCamisetaPeacePreta").textContent = `USD ${(valCamisetaPeacePreta / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valJaquetaDisturb").textContent = `BRL ${valJaquetaDisturb.toFixed(2)}`;
        document.getElementById("usdJaquetaDisturb").textContent = `USD ${(valJaquetaDisturb / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valJaquetaQuadro").textContent = `BRL ${valJaquetaQuadro.toFixed(2)}`;
        document.getElementById("usdJaquetaQuadro").textContent = `USD ${(valJaquetaQuadro / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valMoletomCaptive").textContent = `BRL ${valMoletomCaptive.toFixed(2)}`;
        document.getElementById("usdMoletomCaptive").textContent = `USD ${(valMoletomCaptive / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valMoletomJetSet").textContent = `BRL ${valMoletomJetSet.toFixed(2)}`;
        document.getElementById("usdMoletomJetSet").textContent = `USD ${(valMoletomJetSet / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valMoletomStreetCats").textContent = `BRL ${valMoletomStreetCats.toFixed(2)}`;
        document.getElementById("usdMoletomStreetCats").textContent = `USD ${(valMoletomStreetCats / cotacaoDolar).toFixed(2)}`;

        document.getElementById("valMoletomSufgang").textContent = `BRL ${valMoletomSufgang.toFixed(2)}`;
        document.getElementById("usdMoletomSufgang").textContent = `USD ${(valMoletomSufgang / cotacaoDolar).toFixed(2)}`;
    }

    // Se estiver na página do produto (produto.html)
    if (document.getElementById("tituloPeca")) {
        const peca = window.location.hash;
        let precoPeca = 0;

        if (peca == "#shortAzul") {
            document.getElementById("tituloPeca").textContent = "Bermuda Jeans Jorts Street Business";
            document.getElementById("resumoPeca").textContent = "Bermuda Jeans Jorts Street Business Azul";
            document.getElementById("foto1").src = "./img/bermudas/bermuda_jeans_jortsStreetBusiness_azul_frente.webp";
            document.getElementById("foto2").src = "./img/bermudas/bermuda_jeans_jortsStreetBusiness_azul_verso.webp";
            precoPeca = valShortAzul;
        }
        else if (peca == "#shortPreto") {
            document.getElementById("tituloPeca").textContent = "Bermuda Jeans Jorts Street Business";
            document.getElementById("resumoPeca").textContent = "Bermuda Jeans Jorts Street Business Preta";
            document.getElementById("foto1").src = "./img/bermudas/bermuda_jeans_jortsStreetBusiness_preta_frente.webp";
            document.getElementById("foto2").src = "./img/bermudas/bermuda_jeans_jortsStreetBusiness_preta_verso.webp";
            precoPeca = valShortPreto;
        }
        else if (peca == "#shortsDisturb") {
            document.getElementById("tituloPeca").textContent = "Shorts Disturb Cursive";
            document.getElementById("resumoPeca").textContent = "Shorts Disturb Cursive Preto";
            document.getElementById("foto1").src = "./img/bermudas/shorts_disturbCursive_preto_frente.webp";
            document.getElementById("foto2").src = "./img/bermudas/shorts_disturbCursive_preto_detalhe1.webp";
            precoPeca = valShortsDisturb;
        }
        else if (peca == "#shortsSBLogo") {
            document.getElementById("tituloPeca").textContent = "Shorts Street Business Logo";
            document.getElementById("resumoPeca").textContent = "Shorts Street Business Logo Preto";
            document.getElementById("foto1").src = "./img/bermudas/shorts_streetBusinessLogo_preto_frente.webp";
            document.getElementById("foto2").src = "./img/bermudas/shorts_streetBusinessLogo_preto_detalhe.webp";
            precoPeca = valShortsSBLogo;
        }
        else if (peca == "#calcaNylon") {
            document.getElementById("tituloPeca").textContent = "Calça Disturb Chase Nylon";
            document.getElementById("resumoPeca").textContent = "Calça Disturb Chase Nylon Preta";
            document.getElementById("foto1").src = "./img/calcas/calca_disturbChaseNylon_preta_frente.webp";
            document.getElementById("foto2").src = "./img/calcas/calca_disturbChaseNylon_preta_verso.webp";
            precoPeca = valCalcaNylon;
        }
        else if (peca == "#calcaJogger") {
            document.getElementById("tituloPeca").textContent = "Calça Jogger Sufgang 3M";
            document.getElementById("resumoPeca").textContent = "Calça Jogger Sufgang 3M Preta";
            document.getElementById("foto1").src = "./img/calcas/calca_JoggerSufgang3M_preta_frente.webp";
            document.getElementById("foto2").src = "./img/calcas/calca_JoggerSufgang3M_preta_verso.webp";
            precoPeca = valCalcaJogger;
        }
        else if (peca == "#calcaBarraCrew") {
            document.getElementById("tituloPeca").textContent = "Calça Jeans Barra Crew Local X Global";
            document.getElementById("resumoPeca").textContent = "Calça Jeans Barra Crew Local X Global Azul";
            document.getElementById("foto1").src = "./img/calcas/calcaJeans_BarraCrewLocalXGlobal_azul_frente.webp";
            document.getElementById("foto2").src = "./img/calcas/calcaJeans_BarraCrewLocalXGlobal_azul_verso.webp";
            precoPeca = valCalcaBarraCrew;
        }
        else if (peca == "#calcaTakeOff") {
            document.getElementById("tituloPeca").textContent = "Calça Moletom Take-Off TK_F";
            document.getElementById("resumoPeca").textContent = "Calça Moletom Take-Off TK_F Marrom";
            document.getElementById("foto1").src = "./img/calcas/calcaMoletom_takeOffTK_F_marrom_frente.webp";
            document.getElementById("foto2").src = "./img/calcas/calcaMoletom_takeOffTK_F_marrom_verso.webp";
            precoPeca = valCalcaTakeOff;
        }
        else if (peca == "#calcaTupode") {
            document.getElementById("tituloPeca").textContent = "Calça Tupode Leisure Chino Jeans Sky";
            document.getElementById("resumoPeca").textContent = "Calça Tupode Leisure Chino Jeans Sky Azul";
            document.getElementById("foto1").src = "./img/calcas/calca_TupodeLeisureChino_jeansSky_azul_frente.webp";
            document.getElementById("foto2").src = "./img/calcas/calca_TupodeLeisureChino_jeansSky_azul_verso.webp";
            precoPeca = valCalcaTupode;
        }
        else if (peca == "#camisaSufgang") {
            document.getElementById("tituloPeca").textContent = "Camisa de Botão Sufgang 1.400 D.C.";
            document.getElementById("resumoPeca").textContent = "Camisa de Botão Sufgang 1.400 D.C.";
            document.getElementById("foto1").src = "./img/camisetas/camisaBotao_Sufgang1400DC_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camisaBotao_Sufgang1400DC_verso.webp";
            precoPeca = valCamisaSufgang;
        }
        else if (peca == "#camisetaSnakeskin") {
            document.getElementById("tituloPeca").textContent = "Camiseta Disturb Snakeskin";
            document.getElementById("resumoPeca").textContent = "Camiseta Disturb Snakeskin Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_disturbSnakeskin_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_disturbSnakeskin_preta_verso.webp";
            precoPeca = valCamisetaSnakeskin;
        }
        else if (peca == "#camisetaNoFuture") {
            document.getElementById("tituloPeca").textContent = "Camiseta No Future Barber Shop";
            document.getElementById("resumoPeca").textContent = "Camiseta No Future Barber Shop Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_NoFuture_BarberShop_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_NoFuture_BarberShop_preta_frente.webp";
            precoPeca = valCamisetaNoFuture;
        }
        else if (peca == "#camisetaPalla") {
            document.getElementById("tituloPeca").textContent = "Camiseta Palla World Electrocut";
            document.getElementById("resumoPeca").textContent = "Camiseta Palla World Electrocut Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_PallaWorld_Electrocut_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_PallaWorld_Electrocut_preta_frente.webp";
            precoPeca = valCamisetaPalla;
        }
        else if (peca == "#camisetaMugshot") {
            document.getElementById("tituloPeca").textContent = "Camiseta SB Mugshot";
            document.getElementById("resumoPeca").textContent = "Camiseta SB Mugshot";
            document.getElementById("foto1").src = "./img/camisetas/Camiseta_SBmugshot_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/Camiseta_SBmugshot_verso.webp";
            precoPeca = valCamisetaMugshot;
        }
        else if (peca == "#camisetaJetSet") {
            document.getElementById("tituloPeca").textContent = "Camiseta Street Business Jet Set";
            document.getElementById("resumoPeca").textContent = "Camiseta Street Business Jet Set Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_StreetBusiness_JetSet_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_StreetBusiness_JetSet_preta_verso.webp";
            precoPeca = valCamisetaJetSet;
        }
        else if (peca == "#camisetaNotBeDestroyed") {
            document.getElementById("tituloPeca").textContent = "Camiseta Street Business Not Be Destroyed";
            document.getElementById("resumoPeca").textContent = "Camiseta Street Business Not Be Destroyed Branca";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_StreetBusiness_NotBeDestroyed_branca_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_StreetBusiness_NotBeDestroyed_branca_frente.webp";
            precoPeca = valCamisetaNotBeDestroyed;
        }
        else if (peca == "#camisetaScarface") {
            document.getElementById("tituloPeca").textContent = "Camiseta Street Business Scarface";
            document.getElementById("resumoPeca").textContent = "Camiseta Street Business Scarface Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_StreetBusiness_Scarface_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_StreetBusiness_Scarface_preta_modelo.webp";
            precoPeca = valCamisetaScarface;
        }
        else if (peca == "#camisetaPeaceOff") {
            document.getElementById("tituloPeca").textContent = "Camiseta Sufgang Peace Talk Off-White";
            document.getElementById("resumoPeca").textContent = "Camiseta Sufgang Peace Talk Off-White";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_Sufgang_PeaceTalk_offWhite_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_Sufgang_PeaceTalk_offWhite_verso.webp";
            precoPeca = valCamisetaPeaceOff;
        }
        else if (peca == "#camisetaPeacePreta") {
            document.getElementById("tituloPeca").textContent = "Camiseta Sufgang Peace Talk Preta";
            document.getElementById("resumoPeca").textContent = "Camiseta Sufgang Peace Talk Preta";
            document.getElementById("foto1").src = "./img/camisetas/camiseta_Sufgang_PeaceTalk_preta_frente.webp";
            document.getElementById("foto2").src = "./img/camisetas/camiseta_Sufgang_PeaceTalk_preta_verso.webp";
            precoPeca = valCamisetaPeacePreta;
        }
        else if (peca == "#jaquetaDisturb") {
            document.getElementById("tituloPeca").textContent = "Jaqueta Disturb Euro";
            document.getElementById("resumoPeca").textContent = "Jaqueta Disturb Euro Preta";
            document.getElementById("foto1").src = "./img/casacos/jaqueta_DisturbEuro_preta_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/jaqueta_DisturbEuro_preta_verso.webp";
            precoPeca = valJaquetaDisturb;
        }
        else if (peca == "#jaquetaQuadro") {
            document.getElementById("tituloPeca").textContent = "Jaqueta Quadro Creations Atroide Zohi";
            document.getElementById("resumoPeca").textContent = "Jaqueta Quadro Creations Atroide Zohi Tela Preta";
            document.getElementById("foto1").src = "./img/casacos/jaqueta_QuadroCreationsAtroideZohi_preta_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/jaqueta_QuadroCreationsAtroideZohi_preta_verso.webp";
            precoPeca = valJaquetaQuadro;
        }
        else if (peca == "#moletomCaptive") {
            document.getElementById("tituloPeca").textContent = "Moletom Captive Zoi de Gato";
            document.getElementById("resumoPeca").textContent = "Moletom Captive Zoi de Gato Preto";
            document.getElementById("foto1").src = "./img/casacos/moletom_CaptiveZoiDeGato_preto_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/moletom_CaptiveZoiDeGato_preto_verso.webp";
            precoPeca = valMoletomCaptive;
        }
        else if (peca == "#moletomJetSet") {
            document.getElementById("tituloPeca").textContent = "Moletom Street Business Jet Set";
            document.getElementById("resumoPeca").textContent = "Moletom Street Business Jet Set Preto";
            document.getElementById("foto1").src = "./img/casacos/moletom_StreetBusiness_JetSet_preto_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/moletom_StreetBusiness_JetSet_preto_verso.webp";
            precoPeca = valMoletomJetSet;
        }
        else if (peca == "#moletomStreetCats") {
            document.getElementById("tituloPeca").textContent = "Moletom Street Business Street Cats";
            document.getElementById("resumoPeca").textContent = "Moletom Street Business Street Cats Preto";
            document.getElementById("foto1").src = "./img/casacos/moletom_StreetBusiness_StreetCats_preto_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/moletom_StreetBusiness_StreetCats_preto_verso.webp";
            precoPeca = valMoletomStreetCats;
        }
        else if (peca == "#moletomSufgang") {
            document.getElementById("tituloPeca").textContent = "Moletom Sufgang KML";
            document.getElementById("resumoPeca").textContent = "Moletom Sufgang KML Preto";
            document.getElementById("foto1").src = "./img/casacos/moletom_Sufgang_KML_preto_frente.webp";
            document.getElementById("foto2").src = "./img/casacos/moletom_Sufgang_KML_preto_verso.webp";
            precoPeca = valMoletomSufgang;
        }

        document.getElementById("valPeca").textContent = `BRL ${precoPeca.toFixed(2)}`;
        document.getElementById("usdPeca").textContent = `USD ${(precoPeca / cotacaoDolar).toFixed(2)}`;
    }
}

let getCotacao = function () {
    const valor = Number(document.getElementById("campoCotacao").value);
    if (valor > 0) {
        cotacaoDolar = valor;
        atualizarPrecos();
    }
};

document.getElementById("btnAplicarCotacao").addEventListener("click", getCotacao);
document.getElementById("campoCotacao").addEventListener("change", getCotacao);
window.onload = atualizarPrecos;