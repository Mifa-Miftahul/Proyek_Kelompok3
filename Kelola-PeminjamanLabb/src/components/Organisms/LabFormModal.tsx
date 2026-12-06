
import React, {
  useEffect,
  useState,
} from "react";

import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import type {
  Equipment,
} from "../Molecules/EquipmentRow";

import type {
  LabIcon,
  LabStatus,
} from "../Molecules/LaboranLabCard";

import FormModal from "../Molecules/FormModal";
import FormField from "../Molecules/FormField";
import ChipSelector from "../Molecules/ChipSelector";

// ==================== TYPES ====================

export type Lab = {
  id: string;
  name: string;
  laboran: string;
  room: string;
  kapasitas: number;
  status: LabStatus;
  icon: LabIcon;
  perangkat: Equipment[];
};

export type LabInput = {
  name: string;
  laboran: string;
  room: string;
  kapasitas: number;
  status: LabStatus;
};

type Props = {
  visible: boolean;
  mode: "add" | "edit";
  initial: Lab | null;
  allLabs: Lab[];
  onClose: () => void;
  onSubmit: (
    input: LabInput
  ) => void | Promise<void>;
};

type Errors = Partial<
  Record<
    "name" | "laboran" | "room" | "kapasitas",
    string
  >
>;

const STATUS_OPTIONS: readonly LabStatus[] = [
  "Tersedia",
  "Dipakai",
];

const C = {
  heading: "#132445",
  muted: "#74829A",
};

// ==================== MAIN MODAL ====================

export default function LabFormModal({
  visible,
  mode,
  initial,
  allLabs,
  onClose,
  onSubmit,
}: Props) {

  // ==================== STATE ====================

  const [name, setName] = useState("");
  const [laboran, setLaboran] = useState("");
  const [room, setRoom] = useState("");
  const [kapasitas, setKapasitas] =
    useState("");

  const [status, setStatus] =
    useState<LabStatus>("Tersedia");

  const [errors, setErrors] =
    useState<Errors>({});

  // ==================== INITIAL DATA ====================

  useEffect(() => {
    if (!visible) return;

    setName(initial?.name ?? "");
    setLaboran(initial?.laboran ?? "");
    setRoom(initial?.room ?? "");

    setKapasitas(
      initial?.kapasitas != null
        ? String(initial.kapasitas)
        : ""
    );

    setStatus(
      initial?.status === "Dipakai"
        ? "Dipakai"
        : "Tersedia"
    );

    setErrors({});
  }, [visible, mode, initial?.id]);

  // ==================== HELPERS ====================

  const clearError = (
    key: keyof Errors
  ) => {
    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));
  };

  // ==================== VALIDATION ====================

  const validate = () => {
    const next: Errors = {};

    const normalizedName =
      name.trim().toLowerCase();

    const normalizedRoom =
      room.trim().toLowerCase();

    const otherLabs =
      allLabs.filter(
        (lab) => lab.id !== initial?.id
      );

    // NAMA LABORATORIUM
    if (!name.trim()) {
      next.name =
        "Nama laboratorium wajib diisi.";
    } else if (
      otherLabs.some(
        (lab) =>
          lab.name.trim().toLowerCase() ===
          normalizedName
      )
    ) {
      next.name =
        "Nama laboratorium sudah digunakan.";
    }

    // LABORAN
    if (!laboran.trim()) {
      next.laboran =
        "Laboran penanggung jawab wajib diisi.";
    }

    // RUANGAN
    if (!room.trim()) {
      next.room =
        "Ruangan wajib diisi.";
    } else if (
      otherLabs.some(
        (lab) =>
          lab.room.trim().toLowerCase() ===
          normalizedRoom
      )
    ) {
      next.room =
        "Ruangan sudah digunakan laboratorium lain.";
    }

    // KAPASITAS
    const capacity = Number(kapasitas);

    if (!kapasitas.trim()) {
      next.kapasitas =
        "Kapasitas wajib diisi.";
    } else if (
      !Number.isSafeInteger(capacity) ||
      capacity <= 0
    ) {
      next.kapasitas =
        "Kapasitas harus berupa bilangan bulat lebih dari 0.";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  // ==================== SUBMIT ====================

  const handleSubmit = async () => {
    if (!validate()) {
      console.warn(
        "[SILAKOM] Validasi laboratorium gagal."
      );
      return;
    }

    await onSubmit({
      name: name.trim(),
      laboran: laboran.trim(),
      room: room.trim(),
      kapasitas: Number(kapasitas),
      status,
    });
  };

  const firstError =
    Object.values(errors).find(Boolean);

  // ==================== RENDER ====================

  return (
    <FormModal
      visible={visible}
      title={
        mode === "add"
          ? "Tambah Laboratorium"
          : "Edit Laboratorium"
      }
      subtitle={
        mode === "add"
          ? "Isi data laboratorium baru"
          : initial?.name ??
            "Ubah data laboratorium"
      }
      submitLabel={
        mode === "add"
          ? "Tambah Lab"
          : "Simpan Perubahan"
      }
      onClose={onClose}
      onSubmit={handleSubmit}
      errorMessage={firstError}
    >
      {/* NAMA LAB */}
      <FormField
        label="Nama Laboratorium"
        icon="business-outline"
        placeholder="Contoh: Lab Robotika"
        value={name}
        onChangeText={(value) => {
          setName(value);
          clearError("name");
        }}
        error={errors.name}
        autoCapitalize="words"
      />

      {/* NAMA LABORAN */}
      <FormField
        label="Laboran Penanggung Jawab"
        icon="person-outline"
        placeholder="Nama penanggung jawab"
        value={laboran}
        onChangeText={(value) => {
          setLaboran(value);
          clearError("laboran");
        }}
        error={errors.laboran}
        autoCapitalize="words"
      />

      {/* RUANGAN */}
      <FormField
        label="Ruangan"
        icon="location-outline"
        placeholder="Contoh: Ruang Lab 4"
        value={room}
        onChangeText={(value) => {
          setRoom(value);
          clearError("room");
        }}
        error={errors.room}
        autoCapitalize="words"
      />

      {/* KAPASITAS */}
      <FormField
        label="Kapasitas Laboratorium"
        icon="people-outline"
        placeholder="Contoh: 36"
        value={kapasitas}
        onChangeText={(value) => {
          setKapasitas(
            value.replace(/[^0-9]/g, "")
          );
          clearError("kapasitas");
        }}
        error={errors.kapasitas}
        keyboardType="number-pad"
      />

      {/* STATUS */}
      <View style={styles.statusSection}>
        <Text style={styles.statusLabel}>
          Status Laboratorium
        </Text>

        <ChipSelector
          wrap
          options={STATUS_OPTIONS}
          value={status}
          onChange={(value) =>
            setStatus(value as LabStatus)
          }
        />

        <Text style={styles.statusHint}>
          {status === "Tersedia"
            ? "Laboratorium tersedia untuk digunakan."
            : "Laboratorium sedang digunakan."}
        </Text>
      </View>
    </FormModal>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  statusSection: {
    marginTop: 4,
    marginBottom: 8,
  },

  statusLabel: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 11,
  },

  statusHint: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 10,
  },
});
