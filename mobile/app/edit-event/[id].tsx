import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import EventDatePicker from "../../components/EventDatePicker";
import EventLocationPicker from "../../components/EventLocationPicker";
import type { EventCoordinates } from "../../components/EventLocationMap.types";
import BottomNav from "../../components/BottomNav";
import { useAuthStore } from "../../store/authStore";

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ??
  "http://localhost:3000/api/v1"
).replace(/\/$/, "");

type EventData = {
  id_evenement: number;
  titre: string;
  description: string;
  adresse: string;
  latitude: number | string;
  longitude: number | string;
  date_debut: string;
  date_fin: string;
  nb_places_max: number;
  type_acces: string;
  id_organisateur: number;
};

export default function EditEventScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const { id } = useLocalSearchParams<{ id: string }>();
  const token = useAuthStore((state) => state.token);
  const defaultLocation = useAuthStore((state) => state.location);

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [adresse, setAdresse] = useState("");
  const [adresseInitiale, setAdresseInitiale] = useState("");
  const [location, setLocation] = useState<EventCoordinates | null>(null);
  const [places, setPlaces] = useState("6");
  const [acces, setAcces] = useState<
    "Libre" | "Sur validation"
  >("Libre");

  const [date, setDate] = useState(new Date());
  const [debut, setDebut] = useState(new Date());
  const [fin, setFin] = useState(new Date());

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState(false);

  const chargerEvenement = useCallback(async () => {
    setChargement(true);
    setErreur("");

    try {
      if (!token) {
        throw new Error("Connecte-toi pour modifier cet événement.");
      }

      const response = await fetch(`${API_URL}/events/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Impossible de charger l'événement."
        );
      }

      const event = data as EventData;

      setNom(event.titre ?? "");
      setDescription(event.description ?? "");
      setAdresse(event.adresse ?? "");
      setAdresseInitiale(event.adresse ?? "");
      const latitude = Number(event.latitude);
      const longitude = Number(event.longitude);
      setLocation(
        Number.isFinite(latitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          Number.isFinite(longitude) &&
          longitude >= -180 &&
          longitude <= 180
          ? { latitude, longitude }
          : null,
      );
      setPlaces(String(event.nb_places_max ?? 6));

      setAcces(
        event.type_acces === "public"
          ? "Libre"
          : "Sur validation"
      );

      const dateDebut = new Date(event.date_debut);
      const dateFin = new Date(event.date_fin);

      if (
        Number.isNaN(dateDebut.getTime()) ||
        Number.isNaN(dateFin.getTime())
      ) {
        throw new Error("Les dates de l'événement sont invalides.");
      }

      setDate(dateDebut);
      setDebut(dateDebut);
      setFin(dateFin);
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue."
      );
    } finally {
      setChargement(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (id) {
      chargerEvenement();
    } else {
      setErreur("Identifiant de l'événement manquant.");
      setChargement(false);
    }
  }, [id, chargerEvenement]);

  const enregistrer = async () => {
    if (enregistrement) return;

    setErreur("");
    setSucces(false);

    if (!nom.trim() || !description.trim() || !adresse.trim()) {
      setErreur("Remplis tous les champs obligatoires.");
      return;
    }

    if (nom.trim().length < 3 || nom.trim().length > 150) {
      setErreur("Le titre doit contenir entre 3 et 150 caractères.");
      return;
    }

    const nbPlaces = Number(places);

    if (!Number.isInteger(nbPlaces) || nbPlaces < 2 || nbPlaces > 1000) {
      setErreur("Choisis entre 2 et 1000 places.");
      return;
    }

    if (!location) {
      setErreur("Choisis le point du lieu sur la carte.");
      return;
    }

    const dateDebut = new Date(date);
    dateDebut.setHours(debut.getHours(), debut.getMinutes(), 0, 0);

    const dateFin = new Date(date);
    dateFin.setHours(fin.getHours(), fin.getMinutes(), 0, 0);

    if (
      Number.isNaN(dateDebut.getTime()) ||
      Number.isNaN(dateFin.getTime()) ||
      dateFin <= dateDebut
    ) {
      setErreur("L'heure de fin doit être après l'heure de début.");
      return;
    }

    setEnregistrement(true);

    try {
      if (!token) {
        throw new Error("Session expirée. Reconnecte-toi.");
      }

      const modifications = {
        titre: nom.trim(),
        description: description.trim(),
        adresse: adresse.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
        date_debut: dateDebut.toISOString(),
        date_fin: dateFin.toISOString(),
        nb_places_max: nbPlaces,
        type_acces: acces === "Libre" ? "public" : "sur_validation",
      };

      const response = await fetch(`${API_URL}/events/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(modifications),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join(", ")
          : result.message || "Impossible d'enregistrer.";

        throw new Error(`Erreur ${response.status} : ${message}`);
      }

      setSucces(true);

      // Retour vers les événements organisés
      router.replace("/(tabs)/events");
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Erreur de connexion au serveur."
      );
    } finally {
      setEnregistrement(false);
    }
  };

  if (chargement) {
    return (
      <View style={styles.screen}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.info}>Chargement de l'événement...</Text>
        </View>
        <BottomNav />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, wide && styles.contentWide]}
        keyboardShouldPersistTaps="handled"
      >
      <View style={styles.header}>
        <TouchableOpacity accessibilityLabel="Retour" style={styles.headerIcon} onPress={() => router.back()}>
          <Ionicons name="arrow-back" color={COLORS.text} size={19} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier l'événement</Text>
        <TouchableOpacity accessibilityLabel="Fermer" style={styles.headerIcon} onPress={() => router.back()}>
          <Ionicons name="close" color={COLORS.muted} size={20} />
        </TouchableOpacity>
      </View>
      <Text style={styles.title}>Modifie les détails de ton événement.</Text>
      <Text style={styles.subtitle}>Mets à jour les informations de ta sortie.</Text>

      {erreur !== "" && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{erreur}</Text>
        </View>
      )}

      <View style={[styles.formLayout, wide && styles.formLayoutWide]}>
      <View style={[wide && styles.formColumn, wide && styles.columnWide]}>
      <Text style={styles.sectionTitle}>Informations générales</Text>
      <Text style={styles.label}>Nom de l'événement *</Text>
      <TextInput
        style={styles.input}
        value={nom}
        onChangeText={setNom}
        placeholder="Nom de l'événement"
        placeholderTextColor={COLORS.muted}
        maxLength={150}
      />

      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={description}
        onChangeText={setDescription}
        multiline
        textAlignVertical="top"
        placeholderTextColor={COLORS.muted}
        placeholder="Description"
      />

      <Text style={styles.label}>Nombre de places *</Text>
      <TextInput
        style={styles.input}
        value={places}
        onChangeText={setPlaces}
        keyboardType="number-pad"
      />

      <Text style={styles.label}>Type d'accès *</Text>
      <View style={styles.rowWrap}>
        {(["Libre", "Sur validation"] as const).map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.chip,
              acces === item && styles.chipSelected,
            ]}
            onPress={() => setAcces(item)}
          >
            <Text
              style={[
                styles.chipText,
                acces === item && styles.chipTextSelected,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      </View>
      <View style={[wide && styles.formColumn, wide && styles.columnWide]}>
      <Text style={[styles.sectionTitle, !wide && { marginTop: 24 }]}>Date et localisation</Text>
      <Text style={styles.label}>Date de l'événement *</Text>
      <EventDatePicker
        mode="date"
        value={date}
        onChange={setDate}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Début *</Text>
          <EventDatePicker
            mode="time"
            value={debut}
            onChange={setDebut}
          />
        </View>

        <View style={styles.half}>
          <Text style={styles.label}>Fin *</Text>
          <EventDatePicker
            mode="time"
            value={fin}
            onChange={setFin}
          />
        </View>
      </View>

      <Text style={styles.label}>Lieu et adresse *</Text>
      <TextInput
        style={styles.input}
        value={adresse}
        onChangeText={(value) => {
          setAdresse(value);
          if (value.trim() !== adresseInitiale.trim()) {
            setLocation(null);
          }
        }}
        placeholder="Adresse de l'événement"
        placeholderTextColor={COLORS.muted}
      />

      <EventLocationPicker
        value={location}
        initialLocation={location ?? defaultLocation}
        onChange={setLocation}
      />

      </View>
      </View>

      <View style={[styles.actions, wide && styles.actionsWide]}>
      <TouchableOpacity
        style={[
          styles.saveButton,
          enregistrement && { opacity: 0.5 },
        ]}
        onPress={enregistrer}
        disabled={enregistrement}
      >
        {enregistrement ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <>
            <Ionicons name="save-outline" size={21} color="#FFF" />
            <Text style={styles.saveText}>
              Enregistrer les modifications
            </Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>Annuler</Text>
      </TouchableOpacity>
      </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const COLORS = {
  primary: "#931269",
  background: "#19151A",
  surface: "#292129",
  border: "#41343E",
  text: "#FAF7F4",
  muted: "#B4A7B0",
  accent: "#E3A0CD",
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  contentWide: { maxWidth: 1160, paddingHorizontal: 40, paddingTop: 24 },
  formLayout: { gap: 0 },
  formLayoutWide: { flexDirection: "row", alignItems: "flex-start", gap: 32 },
  formColumn: { flex: 1, minWidth: 0 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  headerIcon: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, color: COLORS.text, fontSize: 15, fontWeight: "700" },
  title: { color: COLORS.text, fontSize: 27, lineHeight: 31, fontWeight: "800", letterSpacing: -0.6, marginBottom: 6 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 18, marginBottom: 16 },
  label: { color: COLORS.text, fontSize: 13, fontWeight: "500", marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, fontSize: 14 },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1, minWidth: 0 },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 22 },
  chipText: { color: COLORS.text, fontSize: 12 },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  center: { flex: 1, backgroundColor: COLORS.background, alignItems: "center", justifyContent: "center", gap: 15 },
  info: { color: COLORS.muted },
  columnWide: { padding: 20, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16 },
  multiline: { minHeight: 125 },
  chipSelected: { backgroundColor: "#3B2335", borderColor: COLORS.accent },
  chipTextSelected: { color: COLORS.accent, fontWeight: "600" },
  actions: { gap: 10, marginTop: 24 },
  actionsWide: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "flex-start" },
  saveButton: { backgroundColor: COLORS.primary, minHeight: 50, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  saveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  cancelButton: { minHeight: 50, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  cancelText: { color: COLORS.muted, fontSize: 15 },
  errorBox: { backgroundColor: "#392129", borderColor: "#B72D38", borderWidth: 1, padding: 12, borderRadius: 12, marginBottom: 16 },
  errorText: { color: "#FFB2B7", fontSize: 14 },
});
