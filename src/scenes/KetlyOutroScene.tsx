import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { SceneBackground } from "../components/SceneBackground";
import {
  TRIAL_CTA_CIRCLE_OUTER_RADIUS_PX,
  TRIAL_CTA_HEIGHT_PX,
  TRIAL_CTA_OUTER_RADIUS_PX,
  TRIAL_CTA_WIDTH_PX,
  trialCtaInnerHighlightStyle,
  trialCtaInnerShellStyle,
  trialCtaLabelRowStyle,
  trialCtaOuterStyle,
} from "./trialCtaButtonShared";

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "500", "600", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242, 240, 233, 0.95)";
const DARK_GOLD_WATERMARK = "rgba(72, 52, 28, 0.92)";
const MUTED = "rgba(200, 198, 192, 0.88)";

/** `public/KETLY для темного.png` — dark-theme lockup. */
const KETLY_LOGO_SRC = "KETLY для темного.png";

// ── Timeline @ 30fps (все привязки локальные; глобальный кадр = start Ketly + local) ─
/** 0.0–0.5s: blur + fade offer (not the button). */
const EXIT_OFFER_FRAMES = 15;
/** Step 1 — squeeze to gold circle. */
const MORPH_START = 12;
/** Squeeze завершён к этому кадру (далее anticipation → swap). */
const SQUEEZE_END = 27;
const BTN_TEXT_FADE_END = 20;
/** Step 2 — anticipation: circle 100% → 80% (1f), затем swap. */
const ANTICIPATION_END = 28;
/**
 * Первый кадр с логотипом (`frame >= SWAP_FRAME`). При старте Ketly @ 1114 → глобально 1142.
 */
export const KETLY_LOGO_FIRST_LOCAL_FRAME = 28;
const SWAP_FRAME = KETLY_LOGO_FIRST_LOCAL_FRAME;
const POP_END = 34;
/** Step 4 — resolve logo 120% → 100%. */
const RESOLVE_END = 48;
/** Burst under logo (hides swap). */
const SWAP_FLASH_FRAMES = 2;
/** Logo moves to upper third after resolve settles. */
const LOGO_MOVE_START = 50;
const LOGO_MOVE_END = 64;
/** Stagger 0.1s between rows. */
const CONTACT_STAGGER_FRAMES = 3;
const CONTACT_ROW_FRAMES = 14;
const CONTACT_WHATSAPP_START = 68;
const CONTACT_TELEGRAM_START = CONTACT_WHATSAPP_START + CONTACT_STAGGER_FRAMES;
const CONTACT_SITE_START = CONTACT_TELEGRAM_START + CONTACT_STAGGER_FRAMES;
/** Gold-line “trim” shimmer on logo. */
const LOGO_SHIMMER_START = 48;
const LOGO_SHIMMER_END = 64;
/** 2.0–5.0s hold (static card). */
const HOLD_START = 86;
const SCENE_END = 176;

function rowMotion(frame: number, start: number): { opacity: number; y: number } {
  const t = frame - start;
  if (t < 0) {
    return { opacity: 0, y: 15 };
  }
  return {
    opacity: interpolate(t, [0, CONTACT_ROW_FRAMES], [0, 1], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
    y: interpolate(t, [0, CONTACT_ROW_FRAMES], [15, 0], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  };
}

export const KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES = SCENE_END;

/**
 * After 7-day trial: offer dissolves, CTA morphs into KETLY logo, contacts cascade, long hold.
 */
export const KetlyOutroScene: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const glowOpacity = interpolate(frame, [0, 10], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const offerBlur = interpolate(frame, [0, EXIT_OFFER_FRAMES], [0, 50], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const offerOpacity = interpolate(frame, [0, EXIT_OFFER_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const squeezeT = interpolate(frame, [MORPH_START, SQUEEZE_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  /** Same easing as squeeze — width + radius stay in sync (no `scaleX`: it distorts corners). */
  const morphWidthPx = interpolate(squeezeT, [0, 1], [TRIAL_CTA_WIDTH_PX, TRIAL_CTA_HEIGHT_PX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const morphOuterRadiusPx = interpolate(
    squeezeT,
    [0, 1],
    [TRIAL_CTA_OUTER_RADIUS_PX, TRIAL_CTA_CIRCLE_OUTER_RADIUS_PX],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const morphInnerRadiusPx = Math.max(0, morphOuterRadiusPx - 1);

  const btnTextOpacity = interpolate(frame, [MORPH_START, BTN_TEXT_FADE_END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const anticipationScale =
    frame < SQUEEZE_END
      ? 1
      : interpolate(frame, [SQUEEZE_END, ANTICIPATION_END], [1, 0.8], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.cubic),
        });

  const logoPopScale =
    frame < ANTICIPATION_END
      ? 1
      : frame < POP_END
        ? interpolate(frame, [ANTICIPATION_END, POP_END], [0.8, 1.2], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.quad),
          })
        : frame < RESOLVE_END
          ? interpolate(frame, [POP_END, RESOLVE_END], [1.2, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            })
          : 1;

  const swapBurstOpacity = interpolate(
    frame,
    [SWAP_FRAME, SWAP_FRAME + SWAP_FLASH_FRAMES],
    [0.92, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) },
  );

  const logoLiftPx =
    frame < LOGO_MOVE_START
      ? 0
      : interpolate(frame, [LOGO_MOVE_START, LOGO_MOVE_END], [0, -210], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

  const shimmerT = interpolate(frame, [LOGO_SHIMMER_START, LOGO_SHIMMER_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const shimmerX = interpolate(shimmerT, [0, 1], [-55, 55]);

  const gridDriftX = frame >= HOLD_START ? (frame - HOLD_START) * 0.12 : 0;
  const gridDriftY = frame >= HOLD_START ? (frame - HOLD_START) * 0.09 : 0;

  const wa = rowMotion(frame, CONTACT_WHATSAPP_START);
  const tg = rowMotion(frame, CONTACT_TELEGRAM_START);
  const site = rowMotion(frame, CONTACT_SITE_START);

  const showCircle = frame < SWAP_FRAME;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={18} gridDriftX={gridDriftX} gridDriftY={gridDriftY} />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 140,
          height: 140,
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 5,
          opacity: glowOpacity * sceneOpacity * offerOpacity,
          background:
            "radial-gradient(circle, rgba(255,230,200,0.95) 0%, rgba(191,161,95,0.35) 38%, transparent 72%)",
          filter: "blur(10px)",
          boxShadow: "0 0 60px rgba(191,161,95,0.45)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 4,
          pointerEvents: "none",
          opacity: sceneOpacity * offerOpacity,
          filter: offerBlur > 0.5 ? `blur(${offerBlur}px)` : undefined,
        }}
      >
        <div
          style={{
            fontFamily: manropeFontFamily,
            fontSize: "min(68vh, 680px)",
            fontWeight: 700,
            color: DARK_GOLD_WATERMARK,
            opacity: 0.12,
            transform: "scale(1)",
            lineHeight: 1,
            userSelect: "none",
            marginTop: "-4%",
          }}
        >
          7
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 15,
          padding: "0 56px",
          opacity: sceneOpacity * offerOpacity,
          gap: 18,
          marginTop: "-5%",
          filter: offerBlur > 0.5 ? `blur(${offerBlur}px)` : undefined,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(40px, 5vw, 50px)",
              fontWeight: 300,
              letterSpacing: "-0.2px",
              color: CREAM,
              textAlign: "center",
              lineHeight: 1.1,
            }}
          >
            7-Day Free Trial
          </div>
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(18px, 2.35vw, 26px)",
              fontWeight: 300,
              letterSpacing: "-0.2px",
              color: CREAM,
              textAlign: "center",
              lineHeight: 1.15,
            }}
          >
            for your Shopify Store
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "20%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          zIndex: 20,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            position: "relative",
            width: TRIAL_CTA_WIDTH_PX,
            minHeight: TRIAL_CTA_HEIGHT_PX,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {showCircle && (
            <div
              style={{
                ...trialCtaOuterStyle({ borderRadiusPx: morphOuterRadiusPx }),
                width: morphWidthPx,
                transform: `scale(${anticipationScale})`,
                transformOrigin: "50% 50%",
              }}
            >
              <div style={trialCtaInnerShellStyle({ borderRadius: morphInnerRadiusPx })}>
                <div
                  style={{
                    ...trialCtaInnerHighlightStyle,
                    borderRadius: morphInnerRadiusPx,
                  }}
                />
                <div style={trialCtaLabelRowStyle}>
                  <span
                    style={{
                      fontFamily: manropeFontFamily,
                      fontSize: 13,
                      fontWeight: 600,
                      letterSpacing: "0.2em",
                      color: CREAM,
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                      opacity: btnTextOpacity,
                    }}
                  >
                    Request trial
                  </span>
                </div>
              </div>
            </div>
          )}

          {frame >= SWAP_FRAME && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) translateY(${logoLiftPx}px) scale(${logoPopScale})`,
                transformOrigin: "50% 50%",
                zIndex: 22,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "min(92vw, 380px)",
                pointerEvents: "none",
              }}
            >
              <div style={{ position: "relative", width: "100%", maxWidth: 300 }}>
                <Img
                  src={staticFile(KETLY_LOGO_SRC)}
                  style={{
                    width: "100%",
                    height: "auto",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: "-4% -6%",
                    borderRadius: 12,
                    pointerEvents: "none",
                    background:
                      "radial-gradient(ellipse 80% 70% at 50% 85%, rgba(255,255,255,0.75) 0%, rgba(191,161,95,0.45) 35%, transparent 65%)",
                    opacity: swapBurstOpacity,
                    mixBlendMode: "screen",
                  }}
                />
                {frame >= LOGO_SHIMMER_START && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 8,
                      pointerEvents: "none",
                      overflow: "hidden",
                      opacity: interpolate(frame, [LOGO_SHIMMER_START, LOGO_SHIMMER_START + 4], [0, 1], {
                        extrapolateRight: "clamp",
                      }),
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: "-20% -40%",
                        background:
                          "linear-gradient(100deg, transparent 35%, rgba(255,255,255,0.22) 48%, rgba(255,230,180,0.45) 50%, rgba(255,255,255,0.2) 52%, transparent 65%)",
                        transform: `translateX(${shimmerX}%) skewX(-12deg)`,
                        mixBlendMode: "overlay",
                        opacity: 0.85,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.26em",
            fontFamily: manropeFontFamily,
            fontSize: "clamp(17px, 2.1vw, 22px)",
            fontWeight: 300,
            letterSpacing: "-0.2px",
            lineHeight: 1.1,
            textAlign: "center",
            maxWidth: "min(520px, 100%)",
            color: GOLD,
            opacity: offerOpacity,
            filter: offerBlur > 0.5 ? `blur(${offerBlur}px)` : undefined,
            zIndex: 16,
          }}
        >
          Zero Risk. Pure ROI.
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "52%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          zIndex: 17,
          opacity: sceneOpacity,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            transform: `translateY(${wa.y}px)`,
            opacity: wa.opacity,
          }}
        >
          <span style={{ fontSize: 22 }} aria-hidden>
            ●
          </span>
          <span
            style={{
              fontFamily: manropeFontFamily,
              fontSize: 17,
              fontWeight: 500,
              color: MUTED,
              letterSpacing: "0.02em",
            }}
          >
            WhatsApp · +62 812 3922 8332
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            transform: `translateY(${tg.y}px)`,
            opacity: tg.opacity,
          }}
        >
          <span style={{ fontSize: 22 }} aria-hidden>
            ●
          </span>
          <span
            style={{
              fontFamily: manropeFontFamily,
              fontSize: 17,
              fontWeight: 500,
              color: MUTED,
              letterSpacing: "0.02em",
            }}
          >
            Telegram · @ketly_ai
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            transform: `translateY(${site.y}px)`,
            opacity: site.opacity,
          }}
        >
          <span style={{ fontSize: 22 }} aria-hidden>
            ●
          </span>
          <span
            style={{
              fontFamily: manropeFontFamily,
              fontSize: 17,
              fontWeight: 500,
              color: MUTED,
              letterSpacing: "0.02em",
            }}
          >
            www.ketly.app
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
