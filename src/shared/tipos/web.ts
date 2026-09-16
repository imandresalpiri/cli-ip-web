export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  web: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      ajustes: {
        Row: {
          ciudad: string | null
          direccion: string | null
          facebook: string | null
          horario: string | null
          lema: string | null
          mostrar_bob: boolean | null
          nit: string | null
          nombre: string | null
          razon_social: string | null
          tiktok: string | null
          whatsapp: string | null
        }
        Insert: {
          ciudad?: string | null
          direccion?: string | null
          facebook?: string | null
          horario?: string | null
          lema?: string | null
          mostrar_bob?: boolean | null
          nit?: string | null
          nombre?: string | null
          razon_social?: string | null
          tiktok?: string | null
          whatsapp?: string | null
        }
        Update: {
          ciudad?: string | null
          direccion?: string | null
          facebook?: string | null
          horario?: string | null
          lema?: string | null
          mostrar_bob?: boolean | null
          nit?: string | null
          nombre?: string | null
          razon_social?: string | null
          tiktok?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      asesores: {
        Row: {
          avatar: string | null
          bio: string | null
          cargo: string | null
          desde: string | null
          especialidades: string[] | null
          facebook: string | null
          handle: string | null
          id: string | null
          nombre: string | null
          orden: number | null
          tiktok: string | null
          whatsapp: string | null
        }
        Insert: {
          avatar?: string | null
          bio?: string | null
          cargo?: string | null
          desde?: string | null
          especialidades?: string[] | null
          facebook?: string | null
          handle?: string | null
          id?: string | null
          nombre?: string | null
          orden?: number | null
          tiktok?: string | null
          whatsapp?: string | null
        }
        Update: {
          avatar?: string | null
          bio?: string | null
          cargo?: string | null
          desde?: string | null
          especialidades?: string[] | null
          facebook?: string | null
          handle?: string | null
          id?: string | null
          nombre?: string | null
          orden?: number | null
          tiktok?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          categoria: string | null
          orden: number | null
          pregunta: string | null
          respuesta: string | null
        }
        Insert: {
          categoria?: string | null
          orden?: number | null
          pregunta?: string | null
          respuesta?: string | null
        }
        Update: {
          categoria?: string | null
          orden?: number | null
          pregunta?: string | null
          respuesta?: string | null
        }
        Relationships: []
      }
      guias: {
        Row: {
          autor: string | null
          autor_avatar: string | null
          autor_handle: string | null
          categoria: string | null
          categoria_etiqueta: string | null
          cuerpo_html: string | null
          minutos: number | null
          orden: number | null
          portada: string | null
          publicado_en: string | null
          resumen: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          titulo: string | null
        }
        Relationships: []
      }
      testimonios: {
        Row: {
          ciudad: string | null
          cliente: string | null
          foto: string | null
          orden: number | null
          texto: string | null
          vehiculo: string | null
        }
        Insert: {
          ciudad?: never
          cliente?: string | null
          foto?: never
          orden?: number | null
          texto?: string | null
          vehiculo?: never
        }
        Update: {
          ciudad?: never
          cliente?: string | null
          foto?: never
          orden?: number | null
          texto?: string | null
          vehiculo?: never
        }
        Relationships: []
      }
      vehiculos: {
        Row: {
          acepta_permuta: boolean | null
          actualizado_en: string | null
          anio: number | null
          banderas_subasta: string[] | null
          carroceria: string | null
          categoria: string | null
          cilindros: string | null
          codigo_titulo: string | null
          color: string | null
          combustible: string | null
          compra_inmediata_usd: number | null
          condicion: string | null
          dano_principal: string | null
          dano_secundario: string | null
          descripcion: string | null
          destacado: boolean | null
          enciende_y_anda: boolean | null
          estado_subasta: string | null
          fecha_subasta: string | null
          fin_subasta_utc: string | null
          id: string | null
          imagen: string | null
          imagenes: string[] | null
          km: number | null
          lote: string | null
          marca: string | null
          modelo: string | null
          motor: string | null
          negociable: boolean | null
          nota_subasta: string | null
          origen: string | null
          precio_bob: number | null
          precio_nota: string | null
          precio_usd: number | null
          publicado_en: string | null
          slug: string | null
          tiene_llave: boolean | null
          tipo: string | null
          titulo: string | null
          traccion: string | null
          transmision: string | null
          ubicacion: string | null
          valor_mercado_usa_usd: number | null
          vin_parcial: string | null
        }
        Relationships: []
      }
      vehiculos_china: {
        Row: {
          acepta_permuta: boolean | null
          actualizado_en: string | null
          anio: number | null
          banderas_subasta: string[] | null
          carroceria: string | null
          categoria: string | null
          cilindros: string | null
          codigo_titulo: string | null
          color: string | null
          combustible: string | null
          compra_inmediata_usd: number | null
          condicion: string | null
          dano_principal: string | null
          dano_secundario: string | null
          descripcion: string | null
          destacado: boolean | null
          enciende_y_anda: boolean | null
          estado_subasta: string | null
          fecha_subasta: string | null
          fin_subasta_utc: string | null
          id: string | null
          imagen: string | null
          imagenes: string[] | null
          km: number | null
          lote: string | null
          marca: string | null
          modelo: string | null
          motor: string | null
          negociable: boolean | null
          nota_subasta: string | null
          origen: string | null
          precio_bob: number | null
          precio_nota: string | null
          precio_usd: number | null
          publicado_en: string | null
          slug: string | null
          tiene_llave: boolean | null
          tipo: string | null
          titulo: string | null
          traccion: string | null
          transmision: string | null
          ubicacion: string | null
          valor_mercado_usa_usd: number | null
          vin_parcial: string | null
        }
        Relationships: []
      }
      vehiculos_oficina: {
        Row: {
          acepta_permuta: boolean | null
          actualizado_en: string | null
          anio: number | null
          banderas_subasta: string[] | null
          carroceria: string | null
          categoria: string | null
          cilindros: string | null
          codigo_titulo: string | null
          color: string | null
          combustible: string | null
          compra_inmediata_usd: number | null
          condicion: string | null
          dano_principal: string | null
          dano_secundario: string | null
          descripcion: string | null
          destacado: boolean | null
          enciende_y_anda: boolean | null
          estado_subasta: string | null
          fecha_subasta: string | null
          fin_subasta_utc: string | null
          id: string | null
          imagen: string | null
          imagenes: string[] | null
          km: number | null
          lote: string | null
          marca: string | null
          modelo: string | null
          motor: string | null
          negociable: boolean | null
          nota_subasta: string | null
          origen: string | null
          precio_bob: number | null
          precio_nota: string | null
          precio_usd: number | null
          publicado_en: string | null
          slug: string | null
          tiene_llave: boolean | null
          tipo: string | null
          titulo: string | null
          traccion: string | null
          transmision: string | null
          ubicacion: string | null
          valor_mercado_usa_usd: number | null
          vin_parcial: string | null
        }
        Insert: {
          acepta_permuta?: boolean | null
          actualizado_en?: string | null
          anio?: number | null
          banderas_subasta?: never
          carroceria?: string | null
          categoria?: never
          cilindros?: never
          codigo_titulo?: never
          color?: string | null
          combustible?: never
          compra_inmediata_usd?: never
          condicion?: string | null
          dano_principal?: never
          dano_secundario?: never
          descripcion?: string | null
          destacado?: boolean | null
          enciende_y_anda?: never
          estado_subasta?: never
          fecha_subasta?: never
          fin_subasta_utc?: never
          id?: string | null
          imagen?: never
          imagenes?: never
          km?: number | null
          lote?: never
          marca?: string | null
          modelo?: string | null
          motor?: string | null
          negociable?: boolean | null
          nota_subasta?: never
          origen?: never
          precio_bob?: never
          precio_nota?: never
          precio_usd?: number | null
          publicado_en?: never
          slug?: string | null
          tiene_llave?: never
          tipo?: never
          titulo?: string | null
          traccion?: string | null
          transmision?: never
          ubicacion?: string | null
          valor_mercado_usa_usd?: never
          vin_parcial?: never
        }
        Update: {
          acepta_permuta?: boolean | null
          actualizado_en?: string | null
          anio?: number | null
          banderas_subasta?: never
          carroceria?: string | null
          categoria?: never
          cilindros?: never
          codigo_titulo?: never
          color?: string | null
          combustible?: never
          compra_inmediata_usd?: never
          condicion?: string | null
          dano_principal?: never
          dano_secundario?: never
          descripcion?: string | null
          destacado?: boolean | null
          enciende_y_anda?: never
          estado_subasta?: never
          fecha_subasta?: never
          fin_subasta_utc?: never
          id?: string | null
          imagen?: never
          imagenes?: never
          km?: number | null
          lote?: never
          marca?: string | null
          modelo?: string | null
          motor?: string | null
          negociable?: boolean | null
          nota_subasta?: never
          origen?: never
          precio_bob?: never
          precio_nota?: never
          precio_usd?: number | null
          publicado_en?: never
          slug?: string | null
          tiene_llave?: never
          tipo?: never
          titulo?: string | null
          traccion?: string | null
          transmision?: never
          ubicacion?: string | null
          valor_mercado_usa_usd?: never
          vin_parcial?: never
        }
        Relationships: []
      }
      vehiculos_usa: {
        Row: {
          acepta_permuta: boolean | null
          actualizado_en: string | null
          anio: number | null
          banderas_subasta: string[] | null
          carroceria: string | null
          categoria: string | null
          cilindros: string | null
          codigo_titulo: string | null
          color: string | null
          combustible: string | null
          compra_inmediata_usd: number | null
          condicion: string | null
          dano_principal: string | null
          dano_secundario: string | null
          descripcion: string | null
          destacado: boolean | null
          enciende_y_anda: boolean | null
          estado_subasta: string | null
          fecha_subasta: string | null
          fin_subasta_utc: string | null
          id: string | null
          imagen: string | null
          imagenes: string[] | null
          km: number | null
          lote: string | null
          marca: string | null
          modelo: string | null
          motor: string | null
          negociable: boolean | null
          nota_subasta: string | null
          origen: string | null
          precio_bob: number | null
          precio_nota: string | null
          precio_usd: number | null
          publicado_en: string | null
          slug: string | null
          tiene_llave: boolean | null
          tipo: string | null
          titulo: string | null
          traccion: string | null
          transmision: string | null
          ubicacion: string | null
          valor_mercado_usa_usd: number | null
          vin_parcial: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      portal_change_password: {
        Args: { p_current: string; p_lead_id: string; p_new: string }
        Returns: boolean
      }
      portal_document_path: {
        Args: { p_document_id: string; p_lead_id: string }
        Returns: {
          storage_path: string
          tipo: string
        }[]
      }
      portal_login: {
        Args: { p_access_code: string; p_password: string }
        Returns: {
          debe_cambiar_clave: boolean
          lead_id: string
          nombre: string
        }[]
      }
      portal_snapshot: { Args: { p_lead_id: string }; Returns: Json }
      registrar_evento: {
        Args: {
          p_event: string
          p_origen?: string
          p_path?: string
          p_ref_id?: string
          p_utm?: Json
          p_visitor_token: string
        }
        Returns: undefined
      }
      solicitar_asesor: {
        Args: {
          p_asesor_handle?: string
          p_origen?: string
          p_source?: string
          p_source_path?: string
          p_utm?: Json
          p_vehiculo_id?: string
          p_visitor_token: string
        }
        Returns: {
          asesor_handle: string
          asesor_id: string
          asesor_nombre: string
          avatar: string
          cargo: string
          es_directo: boolean
          es_respaldo: boolean
          expira_en: string
          mensaje: string
          ref: string
          whatsapp: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  web: {
    Enums: {},
  },
} as const

