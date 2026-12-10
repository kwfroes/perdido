// Folhas opcionais, ativadas somente depois de revisar as 40 poses de cada postura.
// 5 colunas (4 passos + idle), 8 linhas; célula 48×64, âncora 24,63.
export const STEALTH_ROWS=Object.freeze({down:0,up:1,right:2,left:3,upRight:4,upLeft:5,downRight:6,downLeft:7});
export const STEALTH_SIZE=[240,512];
export const STEALTH_FILES={
  female:{
    crouch:'assets/characters/stealth/nawa_crouch.png',
    crawl:'assets/characters/stealth/nawa_crawl.png'
  }
};
// Menor deslocamento por quadro para o passo furtivo, sem alterar a velocidade.
export const STEALTH_STEP_DIST={female:{crouch:6.5,crawl:5}};
export const validStealthSheet=im=>!!im&&im.width===STEALTH_SIZE[0]&&im.height===STEALTH_SIZE[1];
