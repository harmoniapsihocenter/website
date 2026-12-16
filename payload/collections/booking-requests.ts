import type { Access, CollectionConfig } from "payload";

// Visitor data, possibly health-related: only logged-in admin users. The site writes with the Local API (overrideAccess).
const loggedIn: Access = ({ req }) => Boolean(req.user);
const langs = [
  { value: "ro", label: "Română" },
  { value: "en", label: "Engleză" },
  { value: "hu", label: "Maghiară" },
];

export const BookingRequests: CollectionConfig = {
  slug: "booking-requests",
  labels: { singular: "Cerere programare", plural: "Cereri programare" },
  admin: {
    useAsTitle: "name",
    group: "Programări",
    defaultColumns: ["name", "phone", "serviceLabel", "urgency", "status", "createdAt"],
  },
  defaultSort: "-createdAt",
  timestamps: true,
  access: { create: loggedIn, read: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      index: true,
      options: [
        { value: "new", label: "Nou" },
        { value: "contacted", label: "Contactat" },
        { value: "scheduled", label: "Programat" },
        { value: "closed", label: "Închis / anulat" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "urgency",
      type: "select",
      required: true,
      options: [
        { value: "urgent", label: "Urgent" },
        { value: "flexible", label: "Nu e urgent" },
      ],
    },
    { name: "name", type: "text", required: true, label: "Nume" },
    { name: "phone", type: "text", required: true, label: "Telefon" },
    { name: "email", type: "email", required: true },
    { name: "service", type: "relationship", relationTo: "services", label: "Serviciu" },
    { name: "serviceLabel", type: "text", required: true, label: "Serviciu (cum l-a văzut pacientul)" },
    { name: "language", type: "select", required: true, options: langs, label: "Limba consultației" },
    { name: "specialist", type: "relationship", relationTo: "team", admin: { description: "Gol = oricare specialist disponibil" } },
    { name: "location", type: "relationship", relationTo: "locations", label: "Locație" },
    { name: "online", type: "checkbox" },
    { name: "cas", type: "checkbox", label: "Prin CAS" },
    { name: "notes", type: "textarea", label: "Mențiuni" },
    { name: "locale", type: "select", required: true, options: langs, label: "Limba site-ului", admin: { position: "sidebar" } },
    { name: "internalNote", type: "textarea", label: "Notă internă", admin: { position: "sidebar" } },
  ],
};
