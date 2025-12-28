export enum RoomType {
  LIVING_ROOM = 'غرفة المعيشة',
  BEDROOM = 'غرفة النوم',
  KITCHEN = 'المطبخ',
  BATHROOM = 'الحمام',
  DINING_ROOM = 'غرفة الطعام',
  OFFICE = 'مكتب منزلي',
  MAJLIS = 'مجلس عربي',
  OTHER = 'غرفة أخرى'
}

export enum DesignStyle {
  MODERN = 'مودرن (Modern)',
  CLASSIC = 'كلاسيك (Classic)',
  MINIMALIST = 'تبسيطي (Minimalist)',
  BOHEMIAN = 'بوهيمي (Bohemian)',
  SCANDINAVIAN = 'إسكندنافي (Scandinavian)',
  INDUSTRIAL = 'صناعي (Industrial)',
  ISLAMIC_MODERN = 'إسلامي حديث (Islamic Modern)',
  LUXURY = 'فاخر (Luxury)'
}

export interface DesignRequest {
  image: string; // Base64 string
  furnitureImage?: string; // Optional Base64 string for furniture
  roomType: RoomType;
  style: DesignStyle;
  additionalPrompt?: string;
}

export interface GenerationResult {
  originalImage: string;
  generatedImage: string;
  description?: string;
}