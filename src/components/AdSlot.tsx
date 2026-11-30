import { ADS, HOUSE_PROMO } from '../config/ads';
import { Mascot } from './Mascot';

/**
 * 광고 자리. 골프장 상세 시트 맨 아래에서만 쓴다 (지도 화면에는 두지 않는다).
 * config/ads.ts 의 enabled=false(기본) 또는 provider='none' 이면 아무것도 그리지 않는다.
 */
export function AdSlot({ onHouseAction }: { onHouseAction?: () => void }) {
  if (!ADS.enabled || ADS.provider === 'none') return null;
  return (
    <aside className="ad-slot" aria-label="광고">
      <span className="ad-label">광고</span>
      {ADS.provider === 'house' ? <HousePromo onAction={onHouseAction} /> : <AdsenseSlot />}
    </aside>
  );
}

function HousePromo({ onAction }: { onAction?: () => void }) {
  return (
    <div className="ad-house">
      <Mascot pose="cheer" size={52} />
      <div className="ad-house-text">
        <b>{HOUSE_PROMO.title}</b>
        <p>{HOUSE_PROMO.body}</p>
        {onAction && (
          <button type="button" className="btn btn-sm ad-house-cta" onClick={onAction}>
            {HOUSE_PROMO.cta}
          </button>
        )}
      </div>
    </div>
  );
}

/** 자리만 잡아 둔다. 실제 광고 스크립트는 아직 없음 (config/ads.ts 주석 참고). */
function AdsenseSlot() {
  return <div className="ad-reserved" aria-hidden="true" />;
}
