import React, { useState } from "react";

import { supabase } from "./supabase";

function Auth({ setUser }) {

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const handleSignup = async () => {

    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) {
      alert(error.message);
    }
    else {
      alert("Signup Successful");
      setUser(data.user);
    }
  };

  const handleLogin = async () => {

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      alert(error.message);
    }
    else {
      alert("Login Successful");
      setUser(data.user);
    }
  };

  return (

    <div>

      <h2>Login / Signup</h2>

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      <button
        className="option-btn"
        onClick={handleSignup}
      >
        Signup
      </button>

      <button
        className="option-btn"
        onClick={handleLogin}
      >
        Login
      </button>

    </div>
  );
}

export default Auth;