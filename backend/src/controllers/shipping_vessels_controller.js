import {
  getAllShippingSchedules,
  getShippingScheduleByCode,
  createShippingSchedule,
  updateShippingSchedule,
  deleteShippingSchedule,
} from "../models/shipping_schedule_model.js";

export const getShippingVessels = async (req, res) => {
  try {
    const schedules = await getAllShippingSchedules();

    const data = schedules.map((schedule) => ({
      ...schedule,
      schedule_id: schedule.vessel_code,
      estimated_departure_date: schedule.latest_berthing,
      stockpile_names: null,
      loaded_tons: 0,
      allocated_tons: schedule.target_load_tons,
      progress_percentage: 0,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error in getShippingVessels:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getShippingVesselStats = async (req, res) => {
  try {
    const schedules = await getAllShippingSchedules();

    const totalVessels = schedules.length;
    const waitingVessels = schedules.filter(
      (s) => s.loading_status === "waiting"
    ).length;
    const loadingVessels = schedules.filter(
      (s) => s.loading_status === "loading"
    ).length;
    const completedVessels = schedules.filter(
      (s) => s.loading_status === "completed"
    ).length;

    const totalCapacity = schedules.reduce(
      (sum, s) => sum + Number(s.target_load_tons || 0),
      0
    );

    res.status(200).json({
      success: true,
      data: {
        total_vessels: totalVessels,
        waiting_vessels: waitingVessels,
        loading_vessels: loadingVessels,
        completed_vessels: completedVessels,
        total_capacity: totalCapacity,
        avg_loading_hours: 0,
      },
    });
  } catch (error) {
    console.error("Error in getShippingVesselStats:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getShippingVesselDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const vessel = await getShippingScheduleByCode(id);

    const data = {
      ...vessel,
      schedule_id: vessel.vessel_code,
      estimated_departure_date: vessel.latest_berthing,
      loaded_tons: 0,
      allocated_tons: vessel.target_load_tons,
      progress_percentage: 0,
      loading_details: [],
      stockpile_allocation: [],
    };

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error in getShippingVesselDetail:", error);
    const statusCode = error.message.includes("not found") ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

export const createShippingVessel = async (req, res) => {
  try {
    const vesselData = req.body;

    if (
      !vesselData.vessel_code ||
      !vesselData.vessel_name ||
      !vesselData.eta_date
    ) {
      return res.status(400).json({
        success: false,
        message: "Vessel code, vessel name, and ETA date are required",
      });
    }

    const newSchedule = await createShippingSchedule(vesselData);

    const data = {
      ...newSchedule,
      schedule_id: newSchedule.vessel_code,
      estimated_departure_date: newSchedule.latest_berthing,
      loaded_tons: 0,
      allocated_tons: newSchedule.target_load_tons,
      progress_percentage: 0,
    };

    res.status(201).json({
      success: true,
      message: "Shipping vessel created successfully",
      data,
    });
  } catch (error) {
    console.error("Error in createShippingVessel:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateShippingVessel = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedSchedule = await updateShippingSchedule(id, req.body);

    const data = {
      ...updatedSchedule,
      schedule_id: updatedSchedule.vessel_code,
      estimated_departure_date: updatedSchedule.latest_berthing,
      loaded_tons: 0,
      allocated_tons: updatedSchedule.target_load_tons,
      progress_percentage: 0,
    };

    res.status(200).json({
      success: true,
      message: "Shipping vessel updated successfully",
      data,
    });
  } catch (error) {
    console.error("Error in updateShippingVessel:", error);
    const statusCode = error.message.includes("not found") ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteShippingVessel = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteShippingSchedule(id);
    res.status(200).json({
      success: true,
      message: "Shipping vessel deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteShippingVessel:", error);
    const statusCode = error.message.includes("not found") ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};
