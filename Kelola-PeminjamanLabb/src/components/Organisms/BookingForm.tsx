
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';

import LabDropdown, {
  Laboratory,
} from '../Molecules/LabDropdown';

import DateInput from '../Molecules/DateInput';
import TimeRangeInput from '../Molecules/TimeRangeInput';
import BookingTextInput from '../Molecules/BookingTextInput';

import { supabase } from '../../lib/supabase';

import {
  getEquipmentRecommendations,
  EquipmentRecommendationResponse,
} from '../../lib/equipmentRecommendation';

import EquipmentRecommendationCard from './EquipmentRecommendationCard';

// ==================== TYPES ====================

export type BookingFormData = {
  lab: Laboratory | null;
  date: string;
  startTime: string;
  endTime: string;
  className: string;
  subject: string;
  studentCount: string;
  purpose: string;
};

type BookingErrors = {
  [key: string]: string;
};

type Props = {
  onSubmit: (data: BookingFormData) => void | Promise<void>;
};

// ==================== CLASS SUBJECT MAPPING ====================

const CLASS_SUBJECT_MAPPING: Record<string, string[]> = {
  'X TKJ 1': [
    'Dasar-Dasar TJKT',
    'Informatika',
    'K3LH dan Budaya Kerja Industri serta Alat Ukur',
    'Media dan Jaringan Telekomunikasi',
    'Proses Bisnis di Bidang Teknik Jaringan Komputer dan Telekomunikasi',
  ],

  'X TKJ 2': [
    'Dasar-Dasar TJKT',
    'Informatika',
    'K3LH dan Budaya Kerja Industri serta Alat Ukur',
    'Media dan Jaringan Telekomunikasi',
    'Proses Bisnis di Bidang Teknik Jaringan Komputer dan Telekomunikasi',
  ],

  'X TKJ 3': [
    'Dasar-Dasar TJKT',
    'Informatika',
    'K3LH dan Budaya Kerja Industri serta Alat Ukur',
    'Media dan Jaringan Telekomunikasi',
    'Proses Bisnis di Bidang Teknik Jaringan Komputer dan Telekomunikasi',
  ],

  'XI TKJ 1': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],

  'XI TKJ 2': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],

  'XII TKJ 1': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],

  'XII TKJ 2': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],

  'XII TKJ 3': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],

  'XII TKJ 4': [
    'Administrasi Sistem Jaringan',
    'Keamanan Jaringan',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Pemasangan dan Konfigurasi Perangkat Jaringan',
    'Perencanaan dan Pengalamatan Jaringan',
    'Sistem IoT',
    'Teknologi Jaringan Kabel dan Nirkabel',
  ],
};

const CLASS_OPTIONS = Object.keys(CLASS_SUBJECT_MAPPING);

// ==================== DROPDOWN COMPONENT ====================

type DropdownFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  options: string[];
  disabled?: boolean;
  error?: string;
  onSelect: (value: string) => void;
};

function DropdownField({
  label,
  value,
  placeholder,
  options,
  disabled = false,
  error,
  onSelect,
}: DropdownFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={dropdownStyles.container}>
      <Text style={dropdownStyles.label}>
        {label}{' '}
        <Text style={dropdownStyles.required}>*</Text>
      </Text>

      <Pressable
        onPress={() => {
          if (!disabled) {
            setVisible(true);
          }
        }}
        disabled={disabled}
        style={[
          dropdownStyles.field,
          error ? dropdownStyles.errorField : null,
          disabled ? dropdownStyles.disabledField : null,
        ]}
      >
        <Text
          style={[
            dropdownStyles.value,
            !value && dropdownStyles.placeholder,
          ]}
        >
          {value || placeholder}
        </Text>

        <Text style={dropdownStyles.arrow}>⌄</Text>
      </Pressable>

      {error ? (
        <Text style={dropdownStyles.errorText}>
          {error}
        </Text>
      ) : null}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={dropdownStyles.overlay}
          onPress={() => setVisible(false)}
        >
          <Pressable
            style={dropdownStyles.modalContent}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={dropdownStyles.modalTitle}>
              Pilih {label}
            </Text>

            <ScrollView
              style={dropdownStyles.optionsList}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
            >
              {options.map((option) => (
                <Pressable
                  key={option}
                  style={[
                    dropdownStyles.option,
                    value === option &&
                      dropdownStyles.selectedOption,
                  ]}
                  onPress={() => {
                    onSelect(option);
                    setVisible(false);
                  }}
                >
                  <Text
                    style={[
                      dropdownStyles.optionText,
                      value === option &&
                        dropdownStyles.selectedOptionText,
                    ]}
                  >
                    {option}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable
              onPress={() => setVisible(false)}
              style={dropdownStyles.closeButton}
            >
              <Text style={dropdownStyles.closeButtonText}>
                Tutup
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ==================== DROPDOWN STYLES ====================

const dropdownStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },

  label: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 7,
  },

  required: {
    color: '#DC2626',
  },

  field: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },

  disabledField: {
    backgroundColor: '#F1F5F9',
  },

  errorField: {
    borderColor: '#DC2626',
  },

  value: {
    flex: 1,
    color: '#334155',
    fontSize: 12,
  },

  placeholder: {
    color: '#94A3B8',
  },

  arrow: {
    fontSize: 20,
    color: '#64748B',
    marginLeft: 8,
  },

  errorText: {
    color: '#DC2626',
    fontSize: 11,
    marginTop: 5,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },

  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    maxHeight: '75%',
  },

  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 12,
  },

  optionsList: {
    maxHeight: 350,
  },

  option: {
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    borderRadius: 7,
  },

  selectedOption: {
    backgroundColor: '#EFF6FF',
  },

  optionText: {
    fontSize: 12,
    color: '#334155',
  },

  selectedOptionText: {
    color: '#223F91',
    fontWeight: '700',
  },

  closeButton: {
    marginTop: 12,
    padding: 11,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },

  closeButtonText: {
    color: '#334155',
    fontWeight: '600',
    fontSize: 12,
  },
});

// ==================== VALIDATION ====================

const isValidTime = (time: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

function validateBooking(
  data: BookingFormData,
): BookingErrors {
  const errors: BookingErrors = {};

  if (!data.lab) {
    errors.lab = 'Pilih laboratorium terlebih dahulu.';
  }

  if (!data.date) {
    errors.date = 'Tanggal peminjaman wajib diisi.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.date = 'Gunakan format YYYY-MM-DD.';
  } else {
    const [year, month, day] = data.date.split('-').map(Number);

    const selectedDate = new Date(
      year,
      month - 1,
      day,
    );

    const validDate =
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month - 1 &&
      selectedDate.getDate() === day;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!validDate) {
      errors.date = 'Tanggal tidak valid.';
    } else if (selectedDate < today) {
      errors.date = 'Tanggal tidak boleh sudah lewat.';
    }
  }

  if (!isValidTime(data.startTime)) {
    errors.time = 'Jam mulai harus menggunakan format HH:MM.';
  } else if (!isValidTime(data.endTime)) {
    errors.time = 'Jam selesai harus menggunakan format HH:MM.';
  } else if (data.startTime >= data.endTime) {
    errors.time = 'Jam selesai harus setelah jam mulai.';
  }

  if (!data.className.trim()) {
    errors.className = 'Kelas wajib diisi.';
  }

  if (!data.subject.trim()) {
    errors.subject = 'Mata pelajaran wajib diisi.';
  }

  const count = Number(data.studentCount);

  if (
    !data.studentCount ||
    !Number.isInteger(count) ||
    count < 1
  ) {
    errors.studentCount = 'Masukkan jumlah siswa yang valid.';
  } else if (data.lab && count > data.lab.capacity) {
    errors.studentCount =
      `Kapasitas laboratorium maksimal ${data.lab.capacity} siswa.`;
  }

  if (!data.purpose.trim()) {
    errors.purpose = 'Keperluan peminjaman wajib diisi.';
  }

  return errors;
}

// ==================== BOOKING FORM ====================

export default function BookingForm({
  onSubmit,
}: Props) {
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [studentCount, setStudentCount] = useState('');
  const [purpose, setPurpose] = useState('');

  const [errors, setErrors] = useState<BookingErrors>({});

  const [laboratories, setLaboratories] = useState<Laboratory[]>([]);
  const [loadingLabs, setLoadingLabs] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Mata pelajaran mengikuti kelas yang dipilih.
  const subjectOptions = CLASS_SUBJECT_MAPPING[className] ?? [];

  // ==================== AI EQUIPMENT RECOMMENDATION ====================

  const [recommendationLoading, setRecommendationLoading] =
    useState(false);

  const [recommendationError, setRecommendationError] =
    useState('');

  const [recommendationResult, setRecommendationResult] =
    useState<EquipmentRecommendationResponse | null>(null);

  const clearRecommendation = () => {
    setRecommendationResult(null);
    setRecommendationError('');
  };

  const handleGetRecommendations = async () => {
    if (recommendationLoading) return;

    if (
      !lab ||
      !className.trim() ||
      !subject.trim() ||
      !studentCount ||
      !Number.isInteger(Number(studentCount)) ||
      Number(studentCount) < 1 ||
      !purpose.trim()
    ) {
      setRecommendationResult(null);

      setRecommendationError(
        'Lengkapi laboratorium, kelas, mata pelajaran, jumlah siswa, dan keperluan peminjaman terlebih dahulu.',
      );

      return;
    }

    if (Number(studentCount) > lab.capacity) {
      setRecommendationResult(null);

      setRecommendationError(
        `Jumlah siswa melebihi kapasitas laboratorium (${lab.capacity} siswa).`,
      );

      return;
    }

    try {
      setRecommendationLoading(true);
      setRecommendationError('');
      setRecommendationResult(null);

      const result = await getEquipmentRecommendations({
        lab: lab.name,
        className: className.trim(),
        subject: subject.trim(),
        studentCount: Number(studentCount),
        purpose: purpose.trim(),
      });

      setRecommendationResult(result);
    } catch (error: any) {
      setRecommendationError(
        error?.message ||
          'Rekomendasi belum dapat dimuat. Periksa koneksi ke server AI.',
      );
    } finally {
      setRecommendationLoading(false);
    }
  };

  // ==================== FETCH LABORATORIES ====================

  useEffect(() => {
    let mounted = true;

    async function fetchLaboratories() {
      try {
        const { data, error } = await supabase
          .from('laboratorium')
          .select('id_lab, nama_lab, kapasitas')
          .order('nama_lab', { ascending: true });

        if (error) {
          throw error;
        }

        if (mounted) {
          const mappedLabs: Laboratory[] = (data ?? []).map(
            (item) => ({
              id: String(item.id_lab),
              name: item.nama_lab,
              capacity: Number(item.kapasitas),
            }),
          );

          setLaboratories(mappedLabs);
        }
      } catch (error) {
        console.error(
          'Gagal mengambil laboratorium:',
          error,
        );

        if (mounted) {
          Alert.alert(
            'Gagal Memuat Laboratorium',
            'Daftar laboratorium tidak dapat dimuat. Silakan coba lagi.',
          );
        }
      } finally {
        if (mounted) {
          setLoadingLabs(false);
        }
      }
    }

    fetchLaboratories();

    return () => {
      mounted = false;
    };
  }, []);

  // ==================== HANDLE SUBMIT ====================

  const handleSubmit = async () => {
    if (submitting) return;

    if (loadingLabs) {
      Alert.alert(
        'Mohon Tunggu',
        'Daftar laboratorium masih dimuat.',
      );

      return;
    }

    if (laboratories.length === 0) {
      Alert.alert(
        'Laboratorium Tidak Tersedia',
        'Belum ada data laboratorium yang dapat dipilih.',
      );

      return;
    }

    const formData: BookingFormData = {
      lab,
      date,
      startTime,
      endTime,
      className,
      subject,
      studentCount,
      purpose,
    };

    const validationErrors = validateBooking(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      Alert.alert(
        'Periksa Kembali Formulir',
        'Masih ada data yang belum sesuai. Silakan periksa bagian yang ditandai.',
      );

      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(formData);
    } catch {
      // Error sudah ditangani dan ditampilkan oleh halaman peminjaman.
    } finally {
      setSubmitting(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <View style={styles.container}>
      {loadingLabs ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="small"
            color="#223F91"
          />

          <Text style={styles.loadingText}>
            Memuat daftar laboratorium...
          </Text>
        </View>
      ) : (
        <LabDropdown
          laboratories={laboratories}
          selectedLab={lab}
          onSelect={(value) => {
            setLab(value);
            clearRecommendation();

            setErrors((prev) => ({
              ...prev,
              lab: '',
            }));

            const count = Number(studentCount);

            if (count > value.capacity) {
              setErrors((prev) => ({
                ...prev,
                studentCount:
                  `Kapasitas laboratorium maksimal ${value.capacity} siswa.`,
              }));
            } else {
              setErrors((prev) => ({
                ...prev,
                studentCount: '',
              }));
            }
          }}
          error={errors.lab}
        />
      )}

      <DateInput
        value={date}
        onChange={(value) => {
          setDate(value);

          setErrors((prev) => ({
            ...prev,
            date: '',
          }));
        }}
        error={errors.date}
      />

      <TimeRangeInput
        startTime={startTime}
        endTime={endTime}
        onChangeStart={(value) => {
          setStartTime(value);

          setErrors((prev) => ({
            ...prev,
            time: '',
          }));
        }}
        onChangeEnd={(value) => {
          setEndTime(value);

          setErrors((prev) => ({
            ...prev,
            time: '',
          }));
        }}
        error={errors.time}
      />

      {/* ==================== DROPDOWN KELAS ==================== */}

      <DropdownField
        label="Kelas"
        value={className}
        placeholder="Pilih kelas"
        options={CLASS_OPTIONS}
        error={errors.className}
        onSelect={(value) => {
          setClassName(value);

          // Reset mata pelajaran ketika kelas berubah.
          setSubject('');

          clearRecommendation();

          setErrors((prev) => ({
            ...prev,
            className: '',
            subject: '',
          }));
        }}
      />

      {/* ==================== DROPDOWN MATA PELAJARAN ==================== */}

      <DropdownField
        label="Mata Pelajaran"
        value={subject}
        placeholder={
          className
            ? 'Pilih mata pelajaran'
            : 'Pilih kelas terlebih dahulu'
        }
        options={subjectOptions}
        disabled={!className}
        error={errors.subject}
        onSelect={(value) => {
          setSubject(value);
          clearRecommendation();

          setErrors((prev) => ({
            ...prev,
            subject: '',
          }));
        }}
      />

      <BookingTextInput
        label="Jumlah Siswa"
        required
        value={studentCount}
        onChangeText={(value) => {
          const numericValue = value.replace(/[^0-9]/g, '');

          setStudentCount(numericValue);
          clearRecommendation();

          const count = Number(numericValue);

          if (
            numericValue &&
            lab &&
            count > lab.capacity
          ) {
            setErrors((prev) => ({
              ...prev,
              studentCount:
                `Kapasitas laboratorium maksimal ${lab.capacity} siswa.`,
            }));
          } else {
            setErrors((prev) => ({
              ...prev,
              studentCount: '',
            }));
          }
        }}
        placeholder="Masukkan jumlah siswa"
        keyboardType="numeric"
        error={errors.studentCount}
      />

      <BookingTextInput
        label="Keperluan Peminjaman"
        required
        value={purpose}
        onChangeText={(value) => {
          setPurpose(value);
          clearRecommendation();

          setErrors((prev) => ({
            ...prev,
            purpose: '',
          }));
        }}
        placeholder="Jelaskan keperluan penggunaan laboratorium..."
        multiline
        numberOfLines={4}
        error={errors.purpose}
      />

      {/* ==================== AI RECOMMENDATION BUTTON ==================== */}

      <Pressable
        style={({ pressed }) => [
          styles.recommendButton,
          pressed && styles.pressed,
          recommendationLoading && styles.disabledButton,
        ]}
        onPress={handleGetRecommendations}
        disabled={recommendationLoading}
      >
        {recommendationLoading ? (
          <ActivityIndicator
            size="small"
            color="#223F91"
          />
        ) : (
          <Text style={styles.recommendButtonText}>
            ✦ Lihat Rekomendasi Peralatan
          </Text>
        )}
      </Pressable>

      {/* ==================== AI RECOMMENDATION RESULT ==================== */}

      <EquipmentRecommendationCard
        loading={recommendationLoading}
        error={recommendationError}
        items={
          recommendationResult?.recommendations.map(
            (item) => item.equipment,
          ) ?? []
        }
        notice={recommendationResult?.data_notice}
        modelName={recommendationResult?.model_name}
      />

      {/* ==================== FORM NOTE ==================== */}

      <View style={styles.note}>
        <Text style={styles.noteText}>
          Pastikan seluruh informasi sudah benar sebelum
          mengirim pengajuan.
        </Text>
      </View>

      {/* ==================== SUBMIT BUTTON ==================== */}

      <Pressable
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.pressed,
          (submitting ||
            loadingLabs ||
            laboratories.length === 0) &&
            styles.disabledButton,
        ]}
        onPress={handleSubmit}
        disabled={
          submitting ||
          loadingLabs ||
          laboratories.length === 0
        }
      >
        {submitting ? (
          <ActivityIndicator
            size="small"
            color="#FFFFFF"
          />
        ) : (
          <>
            <Text style={styles.submitText}>
              Kirim Pengajuan
            </Text>

            <Text style={styles.submitIcon}>
              →
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 20,
  },

  loadingContainer: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
  },

  loadingText: {
    color: '#64748B',
    fontSize: 12,
  },

  note: {
    backgroundColor: '#F8FAFC',
    padding: 11,
    borderRadius: 9,
    marginBottom: 16,
  },

  noteText: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 17,
  },

  recommendButton: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#223F91',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  recommendButtonText: {
    color: '#223F91',
    fontSize: 12,
    fontWeight: '700',
  },

  submitButton: {
    minHeight: 48,
    backgroundColor: '#223F91',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  submitIcon: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '600',
  },

  pressed: {
    opacity: 0.8,
  },

  disabledButton: {
    opacity: 0.6,
  },
});
