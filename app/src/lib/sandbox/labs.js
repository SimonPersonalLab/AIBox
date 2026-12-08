/* ============================================================
 * labs.js — 引导实验注册表
 * 所有实验统一结构：介绍 + 逐步骤讲解/代码格 + 结论。
 * ============================================================ */

import { LAB_L1 } from './labL1'
import { LAB_L2 } from './labL2'
import { LAB_L3 } from './labL3'
import { LAB_L4 } from './labL4'
import { LAB_L5 } from './labL5'
import { LAB_L6 } from './labL6'

export const LAB_REGISTRY = {
  L1: LAB_L1,
  L2: LAB_L2,
  L3: LAB_L3,
  L4: LAB_L4,
  L5: LAB_L5,
  L6: LAB_L6,
}

export const LAB_ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']

/* 初始实验：URL 参数 ?exp=Lx 优先，默认 L2 */
export function pickInitialLab() {
  const qs = new URLSearchParams(window.location.search)
  const fromUrl = qs.get('exp')
  return fromUrl && LAB_REGISTRY[fromUrl] ? fromUrl : 'L2'
}
