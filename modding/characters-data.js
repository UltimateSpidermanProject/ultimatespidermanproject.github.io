'use strict';

// Each texture label describes how the preview mesh uses that exact catalog
// target. A packed texture may cover several sections of the model.
window.USM_CHARACTERS = [
  ['spider-man', 'Spider-Man', 'Jugables', [
    ['clasico', 'Traje clásico', 'ultimate-spiderman-vwr', 'ultimate_spiderman000', 'ULTIMATE_SPIDERMAN', 'Juego libre y misiones', [
      ['Traje y máscara', 'US_BODY_HIGH'], ['Lentes', 'USEYE'], ['Brillo y tinta', 'US_CHAR_SPHEREMAP_NOINK_3'],
      ['Hilo de telaraña', 'SPIDEYWEBSTRING'], ['Impacto de telaraña', 'FX_WEB_SHOT'], ['Sentido arácnido', 'FX_SM_SENSE'],
    ]],
    ['negro', 'Traje negro', 'usm-blacksuit', 'usm_blacksuit000', 'USM_BLACKSUIT_COSTUME', 'Traje desbloqueable', [
      ['Traje, máscara y emblema', 'USM_BLACKSUIT'],
    ]],
    ['lucha', 'Traje de lucha', 'usm-wrestling', 'usm_wrestling000', 'USM_WRESTLING_COSTUME', 'Traje desbloqueable', [
      ['Traje y máscara', 'SPIDEY_WRESTLING'], ['Lentes', 'US_WRESTLE_EYE'],
    ]],
    ['arachno-man', 'Arachno-Man', 'arachno-man', 'arachno_man000', 'ARACHNO_MAN_COSTUME', 'Traje desbloqueable', [
      ['Traje, máscara y ojos', 'ARACHNO_MAN'],
    ]],
    ['peter-parker', 'Peter Parker', 'peter-parker-viewer', 'peter_parker000', 'PETER_PARKER', 'Variante civil', [
      ['Piel y cara', 'PETER_PARKER'], ['Pelo y pantalón', 'PETER_PARKER_02'], ['Chaqueta y camisa', 'PETER_PARKER_03'], ['Ojos', 'EYE_BROWN'],
    ]],
    ['peter-capucha', 'Peter con capucha', 'peter-hooded-viewer', 'peter_hooded000', 'PETER_HOODED', 'Variante civil', [
      ['Piel y cara', 'PETER_HOODED_01'], ['Sudadera y pantalón', 'PETER_HOODED_02'], ['Ojos', 'EYE_BROWN_DARK'],
    ]],
  ]],
  ['venom', 'Venom', 'Jugables', [
    ['clasico', 'Venom', 'venom-viewer', 'venom000', 'VENOM', 'Juego libre y misiones', [
      ['Cuerpo', 'VENOM_BODY'], ['Ojos', 'VENOM_EYE'], ['Boca y dientes', 'VENOM_MOUTH'],
    ]],
    ['emblema', 'Venom con emblema', 'venom-spider', 'venom_spider000', 'VENOM_SPIDER', 'Variante con emblema arácnido', [
      ['Cuerpo, emblema y dientes', 'VENOM_SPIDER'], ['Ojos', 'VENOM_S_EYE'],
    ]],
    ['eddie-brock', 'Eddie Brock', 'eddie-brock', 'eddie_brock000', 'PK_V07_OPENING_IGC', 'Variante civil en cinemática', [
      ['Piel y cara', 'EDDIE_BROCK'], ['Camisa, pelo y zapatos', 'EDDIE_BROCK_02'], ['Chaqueta', 'EDDIE_BROCK_03'],
    ]],
  ]],
  ['rhino', 'Rhino', 'Rivales y villanos', [
    ['armadura', 'Rhino', 'rhino', 'rhino000', 'S03_RHINO_PACK', 'Misión S03', [
      ['Cuerpo, cara y bandas', 'RHINO'], ['Patrón de la armadura', 'RHINO_2'], ['Ojos', 'RHINO_4'],
      ['Brillo de los ojos', 'RHINO_3'], ['Daño en la espalda', 'RHINO_DAMAGE_BACK'],
    ]],
    ['alex-ohirn', 'Alex O’Hirn', 'alex-ohirn', 'alex_ohirn000', 'S04_RHINO_IGC3', 'Variante civil en cinemática', [
      ['Piel y cara', 'ALEX_OHIRN_HEAD'], ['Camiseta y pantalón', 'ALEX_OHIRN_CLOTH'], ['Ojos', 'EYE_BLUE'], ['Lentes de las gafas', 'CHAR_GLASSES'],
    ]],
  ]],
  ['electro', 'Electro', 'Rivales y villanos', [
    ['traje', 'Con traje', 'electro-suit', 'electro_suit000', 'ELECTRO_SUIT_PACK', 'Variante de combate', [
      ['Traje, piel y cara', 'ELECTRO'], ['Ojos', 'ELECTRO_EYE'],
    ]],
    ['sin-traje', 'Sin traje', 'electro-nosuit', 'electro_nosuit000', 'ELECTRO_NOSUIT_PACK', 'Variante de combate', [
      ['Piel, cara y boca', 'ELECTRO_NOSUIT'], ['Pantalón', 'ELECTRO_NS_PANTS'], ['Brillo de los ojos', 'ELECTRO_POWERS_3'],
    ]],
  ]],
  ['beetle', 'Beetle', 'Rivales y villanos', [
    ['armadura', 'Armadura', 'beetle-viewer', 'beetle000', 'PK_BEETLE_FULL', 'Modelo de combate', [
      ['Traje bajo la armadura', 'BEETLE_01'], ['Armadura, ojos y módulos', 'BEETLE_02'], ['Muñecas', 'BEETLE_03'], ['Alas', 'BEETLE_WINGS'],
    ]],
  ]],
  ['green-goblin', 'Green Goblin', 'Rivales y villanos', [
    ['principal', 'Duende Verde', 'green-goblin', 'green_goblin000', 'PK_S07_GG_VS_SPIDEY', 'Misión S07', [
      ['Piel, cara y ojos', 'GREEN_GOBLIN'], ['Material de bordes', 'GREEN_GOBLIN_02'],
    ]],
  ]],
  ['carnage', 'Carnage', 'Rivales y villanos', [
    ['principal', 'Carnage', 'carnage', 'carnage000', 'PK_V12_VENVSCAR', 'Misión V12', [
      ['Cuerpo y dientes', 'CARNAGE_01'], ['Pecho', 'CARNAGE_02'], ['Ojos', 'CARNAGE_03'],
    ]],
  ]],
  ['shocker', 'Shocker', 'Rivales y villanos', [
    ['principal', 'Shocker', 'shocker', 'shocker000', 'CITY_SHOCKER', 'Encuentro en la ciudad', [
      ['Ropa, piel y metal', 'SHOCKER'], ['Ojos', 'EYE_BLUE'], ['Visor', 'SHOCKER_GLASSES'],
    ]],
  ]],
  ['silver-sable', 'Silver Sable', 'Rivales y villanos', [
    ['principal', 'Silver Sable', 'sable', 'sable000', 'PK_V04_VENOM_VS_SILVER_SABLE', 'Misión V04', [
      ['Traje, piel y pelo', 'SABLE'], ['Ojos', 'EYE_BLUE'],
    ]],
  ]],
  ['boomerang', 'Boomerang', 'Rivales y villanos', [
    ['principal', 'Boomerang', 'boomerang', 'boomerang000', 'CITY_BOOMERANG', 'Encuentro en la ciudad', [
      ['Traje y pelo', 'BOOMERANG'],
    ]],
  ]],
  ['wolverine', 'Wolverine', 'Rivales y villanos', [
    ['principal', 'Wolverine', 'wolverine', 'wolverine000', 'PK_V02_WOLVERINE', 'Combate de la misión V02', [
      ['Piel y cara', 'WOLVERINE_FLESH'], ['Ropa y metal de las garras', 'WOLVERINE_CLOTHES'], ['Ojos', 'EYE_BROWN'],
    ]],
  ]],
  ['johnny-storm', 'Johnny Storm', 'Historia y aliados', [
    ['principal', 'Antorcha Humana', 'johnny-storm', 'johnny_storm000', 'PK_LM_STORM_RACES', 'Carreras de Johnny Storm', [
      ['Traje', 'JOHNNY_STORM_CLOTH_RED'], ['Piel, cara y pelo', 'JOHNNY_STORM_FLESH_RED'], ['Dientes y zonas oscuras', 'EYE_BROWN'],
    ]],
  ]],
  ['mary-jane', 'Mary Jane Watson', 'Historia y aliados', [
    ['principal', 'Mary Jane', 'mary-jane', 'mary_jane000', 'PK_S03_IGC1', 'Cinemática de la misión S03', [
      ['Piel y cara', 'MARY_JANE'], ['Pelo y pantalón', 'MARY_JANE_2'], ['Chaqueta', 'MARY_JANE_3'],
    ]],
  ]],
  ['nick-fury', 'Nick Fury', 'Historia y aliados', [
    ['principal', 'Nick Fury', 'nick-fury', 'nick_fury000', 'PK_S07_OPENING_IGC', 'Cinemática de la misión S07', [
      ['Abrigo, pantalón y piel', 'NICKFURY'], ['Camisa y pantalón', 'NICKFURY_2'], ['Ojo visible', 'EYE_BROWN'],
    ]],
  ]],
  ['sharon-carter', 'Sharon Carter', 'Historia y aliados', [
    ['principal', 'Sharon Carter', 'sharon-carter', 'sharon_carter000', 'PK_S07_ENDING_IGC', 'Cinemática de la misión S07', [
      ['Pelo, chaqueta y botas', 'SHARON_CARTER_HAIR'], ['Piel, cara y guantes', 'SHARON_CARTER_01'], ['Ojos', 'EYE_BLUE'],
    ]],
  ]],
  ['bolivar-trask', 'Bolivar Trask', 'Historia y aliados', [
    ['principal', 'Bolivar Trask', 'bolivar-trask-old', 'bolivar_trask_old000', 'PK_V07_OPENING_IGC', 'Cinemática de la misión V07', [
      ['Piel y cara', 'BOLIVAR_TRASK_OLD_01'], ['Ropa', 'BOLIVAR_TRASK_OLD_02'], ['Ojos y dientes', 'EYE_BROWN'],
    ]],
  ]],
  ['adrian-toomes', 'Adrian Toomes', 'Historia y aliados', [
    ['principal', 'Adrian Toomes', 'toomes', 'toomes000', 'PK_V07_OPENING_IGC', 'Cinemática de la misión V07', [
      ['Piel, cara y ropa', 'ADRIAN_TOOMS'], ['Ojos', 'EYE_BLUE'],
    ]],
  ]],
  ['richard-parker', 'Richard Parker', 'Historia y aliados', [
    ['principal', 'Richard Parker', 'richard-parker', 'richard_parker000', 'CH_VWR_RICHARD_PARKER', 'Galería de personajes', [
      ['Piel y cara', 'RICHARD_PARKER_HEAD'], ['Camisa y chaqueta', 'RICHARD_PARKER_CLOTHES'], ['Pantalón', 'RICHARD_PARKER_PANTS'], ['Ojos y dientes', 'EYE_BROWN'],
    ]],
  ]],
  ['eddie-brock-sr', 'Eddie Brock Sr.', 'Historia y aliados', [
    ['principal', 'Eddie Brock Sr.', 'eddie-brock-sr', 'eddie_brock_sr000', 'CH_VWR_EDDIE_BROCK_SR', 'Galería de personajes', [
      ['Piel y cara', 'EDDIE_BROCK_SR_HEAD'], ['Chaqueta y camisa', 'EDDIE_BROCK_SR_CLOTHES'], ['Pantalón', 'EDDIE_BROCK_SR_PANTS'], ['Ojos y dientes', 'EYE_BLUE'],
    ]],
  ]],
  ['liz-allen', 'Liz Allen', 'Historia y aliados', [
    ['principal', 'Liz Allen', 'liz-allen', 'liz_allen000', 'CH_VWR_LIZ_ALLEN', 'Galería de personajes', [
      ['Piel, cara y ropa', 'LIZ_ALLEN_01'], ['Ojos', 'EYE_BLUE'],
    ]],
  ]],
  ['kong', 'Kong', 'Historia y aliados', [
    ['principal', 'Kong', 'kong', 'kong000', 'CH_VWR_KONG', 'Galería de personajes', [
      ['Piel y cara', 'KONG_01'], ['Camiseta y boca', 'KONG_02'], ['Ojos', 'EYE_BROWN'],
    ]],
  ]],
  ['shield', 'Agente de S.H.I.E.L.D.', 'Grupos y NPC', [
    ['principal', 'Agente', 'shield-agent', 'shield_agent000', 'CITY_SHIELD_AGENT', 'Agente de la ciudad', [
      ['Uniforme y equipo · mapa 01', 'SHIELD_AGENT_01'], ['Uniforme y equipo · mapa 02', 'SHIELD_AGENT_02'], ['Uniforme y equipo · mapa 03', 'SHIELD_AGENT_03'],
    ]],
  ]],
  ['policia', 'Policía de la ciudad', 'Grupos y NPC', [
    ['principal', 'Policía', 'gmu-cop-fat', 'gmu_cop_fat000', 'CITY_FAT_COP', 'Agente de la ciudad', [
      ['Cabeza y piel', 'GMU_COPFAT_HEADS'], ['Camisa y pantalón', 'GMU_COPFAT_SHIRT_1'], ['Ojos', 'EYE_BROWN_DARK'],
    ]],
  ]],
];
