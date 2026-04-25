import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";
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

const { fontFamily: interFontFamily } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const { fontFamily: manropeFontFamily } = loadManrope("normal", {
  weights: ["300", "500", "600", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242, 240, 233, 0.95)";
const DARK_GOLD_WATERMARK = "rgba(72, 52, 28, 0.92)";

/** Slide 11 `.s10-contact-line` — `presentation.html` (без ссылок в видео). */
const CONTACT_TEXT = "rgba(255,255,255,0.52)";
const CONTACT_ICON_SIZE = 21;
const CONTACT_FONT_SIZE_PX = 16;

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
/** Logo moves up after resolve settles (more negative = higher final position). */
const LOGO_MOVE_START = 50;
const LOGO_MOVE_END = 64;
/** Final vertical offset (px) after `LOGO_MOVE_END` (more negative = higher). */
const LOGO_LIFT_END_PX = -420;
/** Stagger 0.1s between rows. */
const CONTACT_STAGGER_FRAMES = 3;
const CONTACT_ROW_FRAMES = 14;
const CONTACT_WHATSAPP_START = 68;
const CONTACT_TELEGRAM_START = CONTACT_WHATSAPP_START + CONTACT_STAGGER_FRAMES;
const CONTACT_SITE_START = CONTACT_TELEGRAM_START + CONTACT_STAGGER_FRAMES;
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
      : interpolate(frame, [LOGO_MOVE_START, LOGO_MOVE_END], [0, LOGO_LIFT_END_PX], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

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
                width: "min(92vw, 430px)",
                pointerEvents: "none",
              }}
            >
              <div style={{ position: "relative", width: "100%", maxWidth: 340 }}>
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
          top: "55%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          marginTop: 10,
          zIndex: 17,
          opacity: sceneOpacity,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            transform: `translateY(${wa.y}px)`,
            opacity: wa.opacity,
            color: CONTACT_TEXT,
          }}
        >
          <svg
            width={CONTACT_ICON_SIZE}
            height={CONTACT_ICON_SIZE}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
            style={{ flexShrink: 0, opacity: 0.85 }}
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <span
            style={{
              fontFamily: interFontFamily,
              fontSize: CONTACT_FONT_SIZE_PX,
              fontWeight: 400,
              letterSpacing: "0.02em",
            }}
          >
            +62 812 3922 8332
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            transform: `translateY(${tg.y}px)`,
            opacity: tg.opacity,
            color: CONTACT_TEXT,
          }}
        >
          <svg
            width={CONTACT_ICON_SIZE}
            height={CONTACT_ICON_SIZE}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
            style={{ flexShrink: 0, opacity: 0.85 }}
          >
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.225-.461-1.899-.903-1.056-.693-1.653-1.124-2.678-1.802-1.185-.781-.417-1.213.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.248-.024c-.106.024-1.793 1.139-5.062 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
          </svg>
          <span
            style={{
              fontFamily: interFontFamily,
              fontSize: CONTACT_FONT_SIZE_PX,
              fontWeight: 400,
              letterSpacing: "0.02em",
            }}
          >
            @ketly_ai
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 10,
            transform: `translateY(${site.y}px)`,
            opacity: site.opacity,
            color: CONTACT_TEXT,
          }}
        >
          <svg
            width={CONTACT_ICON_SIZE}
            height={CONTACT_ICON_SIZE}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            aria-hidden
            style={{ flexShrink: 0, opacity: 0.85 }}
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span
            style={{
              fontFamily: interFontFamily,
              fontSize: CONTACT_FONT_SIZE_PX,
              fontWeight: 400,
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
