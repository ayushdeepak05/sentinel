import React, { useMemo } from 'react';
import { motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';

interface AcousticVaultIrisProps {
  prefersReduced: boolean;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  scale?: MotionValue<number>;
  y?: MotionValue<number>;
  scrollProgress?: MotionValue<number>;
  isOpening?: boolean;
  onActivate?: () => void;
}

const SHUTTER_BLADES = Array.from({ length: 8 }, (_, idx) => idx * 45);
const FREQ_TICKS = Array.from({ length: 48 }, (_, idx) => {
  const angleDeg = (idx * 360) / 48;
  const weight = Math.abs(Math.sin(idx * 0.68)) * 0.75 + Math.abs(Math.cos(idx * 1.35)) * 0.25;
  return { idx, angleDeg, weight };
});
const CORE_SPECTRUM_BARS = [0.44, 0.76, 0.98, 0.64, 1.0, 0.8, 0.54, 0.9, 0.48];

/**
 * Interactive 3D Acoustic Vault / Biometric Iris.
 * Multi-plane Motion 3D stack (`z` depth layers inside `preserve-3d`) with concentric frequency rings,
 * 8 mechanical iris shutter blades that rotate & retract open during scroll/activation,
 * and a luminous Signal Red spectrogram core centered at 50% 50%.
 */
export function AcousticVaultIris({
  prefersReduced,
  tiltX,
  tiltY,
  scale,
  y,
  scrollProgress,
  isOpening = false,
  onActivate,
}: AcousticVaultIrisProps) {
  const fallbackScroll = useMotionValue(0);
  const progressSource = scrollProgress ?? fallbackScroll;

  const shutterRotate = useTransform(progressSource, [0.04, 0.48], [0, 52]);
  const shutterRetract = useTransform(progressSource, [0.04, 0.48], [0, -58]);
  const irisCoreScale = useTransform(progressSource, [0.02, 0.44], [1, 1.38]);

  const bladePaths = useMemo(
    () =>
      SHUTTER_BLADES.map((angle) => ({
        angle,
        d: 'M 150 42 L 222 72 L 194 146 L 154 114 Z',
      })),
    []
  );

  return (
    <motion.div
      data-testid="acoustic-vault-iris"
      style={
        prefersReduced
          ? undefined
          : {
              rotateX: tiltX,
              rotateY: tiltY,
              transformPerspective: 1100,
              transformStyle: 'preserve-3d',
              scale,
              y,
              transformOrigin: '50% 50%',
            }
      }
      className="relative mx-auto flex items-center justify-center"
    >
      <motion.button
        type="button"
        onClick={onActivate}
        aria-label="Interactive biometric voiceprint iris — enter Sentinel workspace"
        whileHover={prefersReduced ? undefined : { scale: 1.025 }}
        whileTap={prefersReduced ? undefined : { scale: 0.985 }}
        style={prefersReduced ? undefined : { transformStyle: 'preserve-3d' }}
        className="group relative flex h-[280px] w-[280px] items-center justify-center rounded-full border border-[var(--color-paper)]/30 bg-[#0D0D10] p-0 shadow-[0_32px_72px_rgba(0,0,0,0.9)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-signal-red)] sm:h-[348px] sm:w-[348px]"
      >
        {/* Background radial glow + chassis base (lowest Z plane) */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : {
                  z: -16,
                  background:
                    'radial-gradient(circle, rgba(229,67,46,0.44) 0%, rgba(75,59,255,0.28) 54%, transparent 74%)',
                }
          }
          className="pointer-events-none absolute inset-3 rounded-full opacity-70 blur-2xl transition-opacity duration-300 group-hover:opacity-95"
        />

        {/* Z-Plane 0 (z: 4): Matte-black machined bezel + 72 perimeter calibration markings */}
        <motion.div
          aria-hidden="true"
          style={prefersReduced ? undefined : { z: 4 }}
          className="pointer-events-none absolute inset-0"
        >
          <svg viewBox="0 0 360 360" className="h-full w-full">
            <defs>
              <radialGradient id="vault-ring-fill" cx="50%" cy="50%" r="50%">
                <stop offset="52%" stopColor="#09090B" stopOpacity="0" />
                <stop offset="86%" stopColor="#1A1A1E" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#26262C" stopOpacity="1" />
              </radialGradient>
            </defs>
            <circle
              cx="180"
              cy="180"
              r="174"
              fill="url(#vault-ring-fill)"
              stroke="var(--color-paper)"
              strokeOpacity="0.3"
              strokeWidth="1.4"
            />
            <circle
              cx="180"
              cy="180"
              r="158"
              fill="none"
              stroke="var(--color-paper)"
              strokeOpacity="0.2"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            {Array.from({ length: 72 }).map((_, i) => {
              const rad = (i * Math.PI * 2) / 72;
              const isMajor = i % 9 === 0;
              const r1 = isMajor ? 160 : 165;
              const r2 = 171;
              return (
                <line
                  key={i}
                  x1={180 + Math.cos(rad) * r1}
                  y1={180 + Math.sin(rad) * r1}
                  x2={180 + Math.cos(rad) * r2}
                  y2={180 + Math.sin(rad) * r2}
                  stroke={isMajor ? 'var(--color-signal-red)' : 'var(--color-paper)'}
                  strokeOpacity={isMajor ? 0.95 : 0.42}
                  strokeWidth={isMajor ? 2 : 1.1}
                />
              );
            })}
            <text
              x="180"
              y="26"
              textAnchor="middle"
              fill="var(--color-paper)"
              fillOpacity="0.72"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="1.6"
            >
              EIDOS · VOICEPRINT IRIS
            </text>
            <text
              x="180"
              y="341"
              textAnchor="middle"
              fill="var(--color-signal-red)"
              fillOpacity="0.95"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="1.8"
            >
              48 KHZ · LIVE APERTURE
            </text>
          </svg>
        </motion.div>

        {/* Z-Plane 1 (z: 24): Counter-rotating Indigo & Paper acoustic phase rings */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 28, repeat: Infinity, ease: 'linear' }
          }
          style={prefersReduced ? undefined : { z: 24 }}
          className="pointer-events-none absolute inset-[11%]"
        >
          <svg viewBox="0 0 280 280" className="h-full w-full">
            <circle
              cx="140"
              cy="140"
              r="130"
              fill="none"
              stroke="var(--color-indigo)"
              strokeWidth="2.4"
              strokeDasharray="28 10 8 10"
              strokeOpacity="0.92"
            />
            <circle
              cx="140"
              cy="140"
              r="116"
              fill="none"
              stroke="var(--color-paper)"
              strokeWidth="1.2"
              strokeDasharray="4 8"
              strokeOpacity="0.58"
            />
          </svg>
        </motion.div>

        {/* Z-Plane 2 (z: 42): 48 radial frequency analyzer bars */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 40, repeat: Infinity, ease: 'linear' }
          }
          style={prefersReduced ? undefined : { z: 42 }}
          className="pointer-events-none absolute inset-[16%]"
        >
          <svg viewBox="0 0 240 240" className="h-full w-full">
            {FREQ_TICKS.map((tick) => {
              const rad = (tick.angleDeg * Math.PI) / 180;
              const inner = 84;
              const barLen = 10 + tick.weight * 22;
              const outer = inner + barLen;
              const isPeak = tick.weight > 0.76;
              return (
                <line
                  key={tick.idx}
                  x1={120 + Math.cos(rad) * inner}
                  y1={120 + Math.sin(rad) * inner}
                  x2={120 + Math.cos(rad) * outer}
                  y2={120 + Math.sin(rad) * outer}
                  stroke={isPeak ? 'var(--color-signal-red)' : 'var(--color-paper)'}
                  strokeOpacity={isPeak ? 0.96 : 0.55}
                  strokeWidth={isPeak ? 2.2 : 1.4}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </motion.div>

        {/* Z-Plane 3 (z: 60): 8-Blade Mechanical Iris Shutter Diaphragm */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : {
                  z: 60,
                  rotate: isOpening ? 54 : shutterRotate,
                }
          }
          animate={
            prefersReduced
              ? undefined
              : isOpening
              ? { scale: 1.48, opacity: 0.2 }
              : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-[21%]"
        >
          <svg viewBox="0 0 300 300" className="h-full w-full overflow-visible">
            <circle
              cx="150"
              cy="150"
              r="114"
              fill="none"
              stroke="var(--color-indigo)"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {bladePaths.map((blade) => (
              <g key={blade.angle} transform={`rotate(${blade.angle} 150 150)`}>
                <motion.g
                  style={
                    !prefersReduced && !isOpening
                      ? { y: shutterRetract }
                      : undefined
                  }
                  animate={
                    !prefersReduced && isOpening
                      ? { y: -56 }
                      : { y: 0 }
                  }
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <path
                    d={blade.d}
                    fill="#1E1E24"
                    stroke="var(--color-paper)"
                    strokeOpacity="0.46"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="188"
                    cy="92"
                    r="2.6"
                    fill="var(--color-paper)"
                    fillOpacity="0.7"
                  />
                </motion.g>
              </g>
            ))}
          </svg>
        </motion.div>

        {/* Z-Plane 4 (z: 84): Luminous Signal Red Spectrogram Core at exact focal center (50% 50%) */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : {
                  z: 84,
                  scale: irisCoreScale,
                }
          }
          className="pointer-events-none relative flex h-[34%] w-[34%] items-center justify-center rounded-full border-2 border-[var(--color-signal-red)] bg-[#1A0908] shadow-[0_0_42px_rgba(229,67,46,0.72)] transition-shadow duration-300 group-hover:shadow-[0_0_58px_rgba(229,67,46,0.95)]"
        >
          {!prefersReduced && (
            <motion.span
              animate={{ scale: [0.92, 1.24, 0.92], opacity: [0.75, 0.12, 0.75] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full border border-[var(--color-signal-red)]"
            />
          )}

          <div className="flex h-11 items-center justify-center gap-[3.5px]">
            {CORE_SPECTRUM_BARS.map((peak, i) => (
              <motion.span
                key={i}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        scaleY: [
                          Math.max(0.28, peak * 0.42),
                          peak,
                          Math.max(0.22, peak * 0.34),
                        ],
                      }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        duration: 1.05 + (i % 3) * 0.22,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: 'easeInOut',
                        delay: i * 0.08,
                      }
                }
                className="h-9 w-[3px] rounded-full bg-[var(--color-signal-red)] shadow-[0_0_10px_rgba(229,67,46,0.95)]"
                style={{
                  transform: prefersReduced ? `scaleY(${peak})` : undefined,
                  transformOrigin: 'center center',
                }}
              />
            ))}
          </div>
        </motion.div>
      </motion.button>
    </motion.div>
  );
}
