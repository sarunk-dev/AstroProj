import { PanchangamRecord, SocialConfig } from '../types';

/**
 * Generates formatted social media post text for Facebook and Instagram
 */
export function generateSocialCaption(
  record: PanchangamRecord,
  config: SocialConfig
): string {
  let template = config.captionTemplate;

  template = template.replace(/{DISPLAY_DATE}/g, record.displayDate || '');
  template = template.replace(/{WEEKDAY}/g, record.weekday || '');
  template = template.replace(/{SAMVATSARAM}/g, record.samvatsaram || '');
  template = template.replace(/{AYANAM}/g, record.ayanam || '');
  template = template.replace(/{MASAM}/g, record.masam || '');
  template = template.replace(/{PAKSHAM}/g, record.paksham || '');
  
  template = template.replace(/{SUNRISE}/g, record.sunrise || '');
  template = template.replace(/{SUNSET}/g, record.sunset || '');
  template = template.replace(/{TITHI}/g, record.tithi || '');
  template = template.replace(/{NAKSHATRAM}/g, record.nakshatram || '');
  template = template.replace(/{YOGAM}/g, record.yogam || '');
  template = template.replace(/{KARANAM}/g, record.karanam || '');

  template = template.replace(/{RAHU_KALAM}/g, record.rahuKalam || '');
  template = template.replace(/{GULIKA_KALAM}/g, record.gulikaKalam || '');
  template = template.replace(/{YAMAGANDAM}/g, record.yamagandam || '');
  template = template.replace(/{ABHIJIT}/g, record.abhijit || '');
  template = template.replace(/{DURMUHURTHAM}/g, record.durmuhurtham || '');
  template = template.replace(/{AMRITAKALAM}/g, record.amritakalam || '');
  template = template.replace(/{VARJYAM}/g, record.varjyam || '');

  template = template.replace(/{HASHTAGS}/g, config.hashtags || '');

  return template;
}
