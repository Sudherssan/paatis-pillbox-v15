import type { Request, Response } from "express";
import { createSupabaseClient } from "../config/supabase";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { full_name, email, password, role } = req.body;

    if (!full_name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Full name, email and password are required.",
      });
      return;
    }

    if (typeof full_name !== "string" || full_name.trim().length < 2) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid full name.",
      });
      return;
    }

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ success: false, message: "Please provide a valid email address." });
      return;
    }

    if (role && role !== "patient") {
      res.status(403).json({
        success: false,
        message: "Caregiver accounts must be provisioned through an authorized process.",
      });
      return;
    }

    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.signUp({
      email: String(email).trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: full_name.trim(),
          role: "patient",
        },
      },
    });

    if (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: data.session
        ? "Registration successful."
        : "Registration successful. Please verify your email.",
      user: data.user,
      session: data.session,
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const supabase = createSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email).trim().toLowerCase(),
      password,
    });

    if (error || !data.session) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    const authenticatedSupabase = createSupabaseClient(
      data.session.access_token
    );

    const { data: profile, error: profileError } =
      await authenticatedSupabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", data.user.id)
        .single();

    if (profileError || !profile) {
      console.error("Login profile lookup error:", profileError);

      res.status(403).json({
        success: false,
        message: "User profile not found. Please contact support.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: data.user,
      profile,
      session: data.session,
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user || !req.supabase) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { data: profile, error } = await req.supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", req.user.id)
      .single();

    if (error || !profile) {
      res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: req.user,
      profile,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve user profile.",
    });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { error } = await req.supabase.auth.signOut();

    if (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    res.status(500).json({
      success: false,
      message: "Logout failed.",
    });
  }
}


export async function refreshSession(req: Request, res: Response): Promise<void> {
  try {
    const refreshToken = req.body?.refresh_token;
    if (typeof refreshToken !== "string" || !refreshToken.trim()) {
      res.status(400).json({ success: false, message: "Refresh token is required." });
      return;
    }
    const supabase = createSupabaseClient();
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session) {
      res.status(401).json({ success: false, message: "Session expired. Please sign in again." });
      return;
    }
    res.status(200).json({ success: true, session: data.session, user: data.user });
  } catch (error) {
    console.error("Refresh session error:", error);
    res.status(500).json({ success: false, message: "Could not refresh the session." });
  }
}
