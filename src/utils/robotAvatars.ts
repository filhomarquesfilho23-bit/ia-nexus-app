import robotAiCore from '../assets/images/robot_ai_core_1796048649113.jpg';
import robotCyberVision from '../assets/images/robot_cyber_vision_1796048649974.jpg';
import robotCodeSentinel from '../assets/images/robot_code_sentinel_1796048649797.jpg';
import robotShieldGuard from '../assets/images/robot_shield_guard_1796048651541.jpg';
import robotCreativeBot from '../assets/images/robot_creative_bot_1796048652448.jpg';
import robotQuantumUnit from '../assets/images/robot_quantum_unit_1796048654144.jpg';

// Conjunto exclusivo e diferente de robôs futuristas dedicado às 16 Categorias
import catRobotDrone from '../assets/images/cat_robot_drone_1796048976699.jpg';
import catRobotMecha from '../assets/images/cat_robot_mecha_1796048975584.jpg';
import catRobotAudio from '../assets/images/cat_robot_audio_1796048977735.jpg';
import catRobotAnalyst from '../assets/images/cat_robot_analyst_1796048978148.jpg';
import catRobotBuilder from '../assets/images/cat_robot_builder_1796048979122.jpg';
import catRobotAstra from '../assets/images/cat_robot_astra_1796048980345.jpg';

export const ROBOT_AVATARS: string[] = [
  robotAiCore,
  robotCyberVision,
  robotCodeSentinel,
  robotShieldGuard,
  robotCreativeBot,
  robotQuantumUnit,
];

export const CATEGORY_ROBOT_AVATARS: string[] = [
  catRobotDrone,
  catRobotMecha,
  catRobotAudio,
  catRobotAnalyst,
  catRobotBuilder,
  catRobotAstra,
];

/**
 * Retorna a foto de robô futurista correspondente à ferramenta pelo número ou categoria.
 */
export function getToolRobotImage(toolNumber: number, category?: string): string {
  const cat = (category || '').toLowerCase();
  if (toolNumber === 79 || cat.includes('segur')) {
    return robotShieldGuard;
  }
  const index = Math.abs((toolNumber || 1) - 1) % ROBOT_AVATARS.length;
  return ROBOT_AVATARS[index];
}

/**
 * Retorna uma foto exclusiva de robô para os cartões de Categorias (diferente dos robôs das ferramentas).
 */
export function getCategoryRobotImage(categoryIndex: number, categoryName?: string): string {
  const name = (categoryName || '').toLowerCase();
  if (name.includes('áudio') || name.includes('audio') || name.includes('voz') || name.includes('música')) {
    return catRobotAudio;
  }
  if (name.includes('financ') || name.includes('dados') || name.includes('pesquis') || name.includes('educa')) {
    return catRobotAnalyst;
  }
  if (name.includes('program') || name.includes('código') || name.includes('autom')) {
    return catRobotBuilder;
  }
  if (name.includes('segur') || name.includes('vídeo') || name.includes('video')) {
    return catRobotMecha;
  }
  if (name.includes('imagem') || name.includes('imagens') || name.includes('design')) {
    return catRobotDrone;
  }
  const index = Math.abs(categoryIndex) % CATEGORY_ROBOT_AVATARS.length;
  return CATEGORY_ROBOT_AVATARS[index];
}
