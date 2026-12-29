"use client";
import { useState } from "react";
import { Profile } from "@/lib/model";
import { accessLabel, usesUsername } from "@/lib/client-login";
import { Form, Phone, Password } from "@/app/forms";
import { client } from "../actions";

export default function ClientForm({ p }: { p?: Profile }) {
  const [direct, setDirect] = useState(p ? usesUsername(p.email) : true);
  return (
    <Form
      action={client}
      finishOnSuccess
      label={
        p
          ? "Salvar alterações"
          : direct
            ? "Cadastrar cliente"
            : "Enviar convite de ativação"
      }
    >
      {p ? (
        <input type="hidden" name="id" value={p.id} />
      ) : (
        <label>
          Forma de acesso
          <select
            name="method"
            value={direct ? "username" : "email"}
            onChange={(e) => setDirect(e.target.value === "username")}
          >
            <option value="username">Usuário e senha</option>
            <option value="email">Convite por e-mail</option>
          </select>
        </label>
      )}
      {p && (
        <input
          type="hidden"
          name="method"
          value={direct ? "username" : "email"}
        />
      )}
      {direct && (
        <>
          {p && (
            <input
              type="hidden"
              name="originalUsername"
              value={accessLabel(p.email)}
            />
          )}
          <label>
            Usuário
            <input
              required
              name="username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={32}
              minLength={3}
              pattern={"[a-zA-Z0-9][a-zA-Z0-9_\\-]{2,31}"}
              placeholder="valeriaethiago"
              defaultValue={p ? accessLabel(p.email) : ""}
            />
            <small>
              Use de 3 a 32 letras sem acentos, números, hífen ou sublinhado.
              Comece com uma letra ou número.
            </small>
          </label>
          <Password
            fresh
            repeat={false}
            optional={!!p}
            label={p ? "Nova senha (opcional)" : "Senha"}
          />
          <small>
            {p ? "Deixe em branco para manter a senha atual. " : ""}Use pelo
            menos 12 caracteres.
          </small>
        </>
      )}
      <label>
        Nome{direct ? " (opcional)" : ""}
        <input
          required={!direct}
          name="name"
          minLength={2}
          maxLength={120}
          defaultValue={p?.name}
        />
      </label>
      {!direct && (
        <label>
          E-mail de acesso
          <input required type="email" name="email" defaultValue={p?.email} />
        </label>
      )}
      <Phone optional value={p?.phone || ""} label="Telefone (opcional)" />
      {p && (
        <>
          <label className="check">
            <input type="checkbox" defaultChecked={p.active} name="active" />
            Acesso ativo
          </label>
          <p>Verifique a identidade do titular antes de alterar o acesso.</p>
        </>
      )}
    </Form>
  );
}
