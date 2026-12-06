
export type EquipmentRecommendationRequest = {
  lab: string;
  className: string;
  subject: string;
  studentCount: number;
  purpose: string;
};

export type EquipmentRecommendationResponse = {
  model_name: string;
  data_notice: string;
  recommendations: {
    equipment: string;
    source: string;
  }[];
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
    response = await fetch(`${baseUrl}/recommend-equipment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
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

  return (await response.json()) as EquipmentRecommendationResponse;
}
