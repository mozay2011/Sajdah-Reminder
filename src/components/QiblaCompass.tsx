import React, { useEffect, useState } from 'react';
import { Compass, RotateCw, X, ShieldCheck, MapPin } from 'lucide-react';
import { QiblaInfo } from '../types';

interface QiblaCompassProps {
  qibla: QiblaInfo;
  userCity: string;
  onClose: () => void;
}

export const QiblaCompass: React.FC<QiblaCompassProps> = ({ qibla, userCity, onClose }) => {
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorAvailable, setSensorAvailable] = useState<boolean>(false);
  const [permissionRequested, setPermissionRequested] = useState<boolean>(false);
  const [manualOffset, setManualOffset] = useState<number>(0);

  // Request device orientation permission (for iOS Safari & modern Android)
  const requestOrientation = async () => {
    setPermissionRequested(true);
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      // @ts-expect-error iOS Safari permission API
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        // @ts-expect-error iOS Safari permission API
        const response = await DeviceOrientationEvent.requestPermission();
        if (response === 'granted') {
          initOrientationListener();
        }
      } catch {
        // Fallback to manual
      }
    } else {
      initOrientationListener();
    }
  };

  const initOrientationListener = () => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      // @ts-expect-error webkitCompassHeading for iOS
      const compass = e.webkitCompassHeading || (e.alpha !== null ? 360 - e.alpha : null);
      if (compass !== null && !isNaN(compass)) {
        setDeviceHeading(compass);
        setSensorAvailable(true);
      }
    };

    window.addEventListener('deviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', handleOrientation as EventListener, true);
  };

  useEffect(() => {
    initOrientationListener();
    return () => {
      // clean up
    };
  }, []);

  // Compute effective compass rotation and relative Qibla angle
  const effectiveHeading = sensorAvailable ? deviceHeading : manualOffset;
  // Relative angle to turn device towards Kaaba
  const relativeQiblaAngle = (qibla.angle - effectiveHeading + 360) % 360;
  // Check if user is currently facing Qibla within 5 degrees
  const isFacingQibla = Math.abs(relativeQiblaAngle < 180 ? relativeQiblaAngle : 360 - relativeQiblaAngle) <= 6;

  return (
    <div className="fixed inset-0 z-50 bg-[#041e19]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div
        id="qibla-compass-modal"
        className="relative w-full max-w-md bg-[#062a22] border border-[#d4af37]/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-5 text-center overflow-hidden"
      >
        {/* Decorative gold aura */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#d4af37]/5 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          id="close-qibla-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title & Coordinates */}
        <div className="space-y-1 pt-1">
          <p className="text-[#d4af37] text-xs font-bold uppercase tracking-[0.3em]">
            Qibla Direction
          </p>
          <h3 className="text-2xl font-serif font-light italic text-[#e5e7eb]">
            Towards the Holy Kaaba
          </h3>
          <p className="text-xs text-emerald-400/70 flex items-center justify-center gap-1.5 pt-1 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
            <span><strong>{userCity}</strong></span>
            <span>•</span>
            <span><strong>{qibla.distanceKm.toLocaleString()} km</strong> away</span>
          </p>
        </div>

        {/* Compass Dial Container */}
        <div className="relative w-64 h-64 mx-auto my-3 flex items-center justify-center">
          {/* Compass Outer Ring with Degree Marks */}
          <div
            className="absolute inset-0 rounded-full border-2 border-white/10 bg-[#041e19]/50 shadow-inner transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${-effectiveHeading}deg)` }}
          >
            {/* North Indicator */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-extrabold text-rose-400 tracking-wider">
              N
            </div>
            {/* East */}
            <div className="absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-bold text-emerald-400/50">
              E
            </div>
            {/* South */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-bold text-emerald-400/50">
              S
            </div>
            {/* West */}
            <div className="absolute top-1/2 left-2.5 -translate-y-1/2 text-xs font-bold text-emerald-400/50">
              W
            </div>

            {/* Minor Tick Marks */}
            <div className="absolute inset-2.5 rounded-full border border-dashed border-[#d4af37]/20" />
          </div>

          {/* Qibla Pointer Arm (rotates to the exact Qibla bearing) */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${relativeQiblaAngle}deg)` }}
          >
            {/* Kaaba Golden Icon & Arrow */}
            <div className="flex flex-col items-center -mt-2">
              <div
                className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all ${
                  isFacingQibla
                    ? 'bg-[#d4af37] text-[#041e19] ring-4 ring-[#d4af37]/40 scale-105'
                    : 'bg-[#041e19] text-[#d4af37] border border-[#d4af37]/40'
                }`}
              >
                <span>🕋</span>
                <span>{qibla.angle}° {qibla.compassDirection}</span>
              </div>
              <div className="w-1 h-20 bg-gradient-to-t from-transparent via-[#d4af37] to-[#d4af37] rounded-full" />
            </div>
          </div>

          {/* Compass Center Pivot */}
          <div className="w-14 h-14 rounded-full bg-[#062a22] border-2 border-[#d4af37]/40 flex items-center justify-center shadow-lg">
            <Compass className="w-6 h-6 text-[#d4af37]" />
          </div>
        </div>

        {/* Alignment Status Banner */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isFacingQibla
              ? 'bg-[#d4af37]/15 border-[#d4af37]/50 text-[#d4af37] shadow-lg'
              : 'bg-white/5 border-white/10 text-emerald-400/70'
          }`}
        >
          {isFacingQibla ? (
            <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#d4af37]">
              <ShieldCheck className="w-5 h-5 text-[#d4af37]" />
              <span>Aligned! Facing the Holy Kaaba</span>
            </div>
          ) : (
            <div className="text-xs space-y-1">
              <div className="font-medium text-[#e5e7eb]">
                Align device with the golden pointer at <strong>{qibla.angle}°</strong>
              </div>
              <div className="text-[11px] text-emerald-400/50 uppercase tracking-wider">
                True Bearing: {qibla.angle}° {qibla.compassDirection} from North
              </div>
            </div>
          )}
        </div>

        {/* Sensor / Manual Rotation Slider Controls */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          {!sensorAvailable && !permissionRequested && (
            <button
              onClick={requestOrientation}
              className="w-full py-2.5 px-3 rounded-xl bg-[#d4af37]/15 hover:bg-[#d4af37]/25 text-xs font-bold text-[#d4af37] border border-[#d4af37]/30 transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Calibrate Sensor</span>
            </button>
          )}

          <div className="flex items-center gap-3 text-xs text-emerald-400/60">
            <span className="uppercase tracking-wider text-[10px] font-bold">Manual Compass:</span>
            <input
              type="range"
              min="0"
              max="359"
              value={manualOffset}
              onChange={(e) => setManualOffset(Number(e.target.value))}
              className="flex-1 accent-[#d4af37] bg-white/10"
            />
            <span className="font-mono w-10 text-right text-[#d4af37] font-medium">{manualOffset}°</span>
          </div>
        </div>
      </div>
    </div>
  );
};
