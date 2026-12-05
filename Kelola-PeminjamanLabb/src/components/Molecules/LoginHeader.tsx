import { View, Text, StyleSheet } from "react-native";
import LogoSILAKOM from "./LogoSILAKOM";

const COLORS = {
  primary: "#1D4ED8",
  primaryDark: "#1E3A8A",
  heading: "#0F172A",
  body: "#475569",
  muted: "#64748B",
  white: "#FFFFFF",
  line: "#D8E3F2",
  softBlue: "#EEF4FF",
  softBlue2: "#DCEBFF",
  chipBg: "#EAF2FF",
};

export default function LoginHeader() {
  return (
    <View style={styles.wrapper}>
      <View style={styles.brandRow}>
        <View style={styles.logoBox}>
          <LogoSILAKOM size={30} color={COLORS.white} />
        </View>

        <View style={styles.brandTextWrap}>

          <Text style={styles.brandName}>
            silakom<Text style={styles.brandDot}>.</Text>
          </Text>

          <Text style={styles.brandSub}>
            Sistem Informasi Laboratorium Komputer
          </Text>
        </View>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroTextBlock}>
          <Text style={styles.eyebrow}>LAB MANAGEMENT PLATFORM</Text>

          <Text style={styles.title}>Kelola laboratorium dengan cara yang lebih cerdas.</Text>

          <Text style={styles.description}>
            Dirancang untuk Guru dan Laboran agar aktivitas peminjaman,
            pemantauan, dan pengelolaan laboratorium terasa lebih rapi,
            cepat, dan modern.
          </Text>

        </View>

        <View style={styles.visualCard}>
          <View style={styles.visualHeader}>
            <Text style={styles.visualHeaderText}>Lab Overview</Text>
            <View style={styles.onlineBadge}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Online</Text>
            </View>
          </View>

          <View style={styles.screenMockup}>
            <View style={styles.screenTopBar}>
              <View style={styles.screenTopLeft}>
                <View style={styles.smallSquare} />
                <View>
                  <Text style={styles.screenTitle}>Ruang Lab</Text>
                  <Text style={styles.screenSubtitle}>Komputer • Aktif</Text>
                </View>
              </View>

              <View style={styles.miniPill}>
                <Text style={styles.miniPillText}>12 Unit</Text>
              </View>
            </View>

            <View style={styles.metricRow}>
              <View style={styles.metricCardPrimary}>
                <Text style={styles.metricLabelLight}>Terjadwal</Text>
                <Text style={styles.metricValueLight}>08</Text>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Tersedia</Text>
                <Text style={styles.metricValue}>24</Text>
              </View>
            </View>

            <View style={styles.listItem}>
              <View style={styles.listDot} />
              <View style={styles.listLineLong} />
            </View>

            <View style={styles.listItem}>
              <View style={[styles.listDot, styles.listDotAlt]} />
              <View style={styles.listLineShort} />
            </View>

            <View style={styles.gridDots}>
              <View style={styles.gridRow}>
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
              </View>
              <View style={styles.gridRow}>
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
                <View style={styles.gridDot} />
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

brandRow: {
  flexDirection: "row",
  alignItems: "center",
  marginBottom: 18,
},

  logoBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D4ED8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 5,
  },

  brandTextWrap: {
    flex: 1,
    marginLeft: 14,
  },


  brandName: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -1.2,
    color: COLORS.heading,
    lineHeight: 30,
  },

  brandDot: {
    color: COLORS.primary,
  },

  brandSub: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
  },

  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#E6EEF8",
    overflow: "hidden",
  },

heroTextBlock: {
  paddingHorizontal: 18,
  paddingTop: 22,
  paddingBottom: 20,
},

  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 10,
  },

  title: {
    color: COLORS.heading,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -1.0,
    lineHeight: 32,
  },

  description: {
    marginTop: 10,
    color: COLORS.body,
    fontSize: 13,
    lineHeight: 20,
  },


  visualCard: {
    marginHorizontal: 14,
    marginBottom: 14,
    borderRadius: 22,
    backgroundColor: COLORS.primaryDark,
    padding: 14,
  },

  visualHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  visualHeaderText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },

  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
    marginRight: 6,
  },

  onlineText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },

  screenMockup: {
    borderRadius: 18,
    backgroundColor: COLORS.softBlue,
    padding: 12,
    overflow: "hidden",
  },

  screenTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  screenTopLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },

  smallSquare: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    marginRight: 10,
  },

  screenTitle: {
    color: COLORS.heading,
    fontSize: 12,
    fontWeight: "800",
  },

  screenSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 2,
  },

  miniPill: {
    backgroundColor: COLORS.softBlue2,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  miniPillText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: "700",
  },

  metricRow: {
    flexDirection: "row",
    marginTop: 12,
  },

  metricCardPrimary: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 12,
    marginRight: 8,
  },

  metricCard: {
    width: 96,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
  },

  metricLabelLight: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 10,
    marginBottom: 4,
  },

  metricValueLight: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
  },

  metricLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 4,
  },

  metricValue: {
    color: COLORS.heading,
    fontSize: 20,
    fontWeight: "900",
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  listDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginRight: 8,
  },

  listDotAlt: {
    backgroundColor: "#94A3B8",
  },

  listLineLong: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C6D7EF",
  },

  listLineShort: {
    width: "68%",
    height: 8,
    borderRadius: 4,
    backgroundColor: "#D6E2F2",
  },

  gridDots: {
    marginTop: 12,
  },

  gridRow: {
    flexDirection: "row",
    marginBottom: 6,
  },

  gridDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#B8CBE7",
    marginRight: 6,
  },
});