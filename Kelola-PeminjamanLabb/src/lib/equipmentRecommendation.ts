
export type EquipmentRecommendationRequest = {
  lab: string;
  className: string;
  subject: string;
  studentCount: number;
  purpose: string;
};

// Format yang digunakan oleh BookingForm.tsx
export type EquipmentRecommendationResponse = {
  model_name: string;
  data_notice: string;
  recommendations: {
    equipment: string;
    source: string;
  }[];
};

// Format respons asli dari FastAPI
type ApiRecommendationResponse = {
  success: boolean;
  model: string;
  recommendations: {
    equipment: string;
    source: string;
  }[];
  notice: string;
};

const API_URL = process.env.EXPO_PUBLIC_AI_API_URL;

export async function getEquipmentRecommendations(
  payload: EquipmentRecommendationRequest,
): Promise<EquipmentRecommendationResponse> {
  if (!API_URL) {
    throw new Error(
      'EXPO_PUBLIC_AI_API_URL belum diatur pada file .env.',
    );
  }

  const baseUrl = API_URL.replace(/\/$/, '');

  let response: Response;

  try {
    response = await fetch(
      `${baseUrl}/recommend-equipment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server AI. Pastikan FastAPI aktif dan alamat IP pada .env benar.',
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;

    throw new Error(
      typeof detail === 'string'
        ? detail
        : `Server AI mengembalikan HTTP ${response.status}.`,
    );
  }

  const data =
    (await response.json()) as ApiRecommendationResponse;

  if (!data.success) {
    throw new Error(
      'Server AI tidak berhasil menghasilkan rekomendasi.',
    );
  }

  return {
    model_name: data.model,
    data_notice: data.notice,
    recommendations: data.recommendations ?? [],
  };
}
