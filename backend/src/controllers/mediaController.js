const path = require('path');
const fs = require('fs');
const { Media, Motor } = require('../models');
const { getFileType } = require('../middleware/upload');
const { logActivity } = require('../utils/activityLogger');

async function getByMotor(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.params.motorId);
    if (!motor) return res.status(404).json({ success: false, message: 'Motor no encontrado.' });

    const media = await Media.findAll({ where: { motor_id: req.params.motorId }, order: [['created_at', 'DESC']] });
    res.json({ success: true, data: { media } });
  } catch (error) { next(error); }
}

async function upload(req, res, next) {
  try {
    const motor = await Motor.findByPk(req.params.motorId);
    if (!motor) return res.status(404).json({ success: false, message: 'Motor no encontrado.' });
    if (!req.files || req.files.length === 0) return res.status(400).json({ success: false, message: 'No se proporcionaron archivos.' });

    const records = [];
    for (const file of req.files) {
      const r = await Media.create({
        motor_id: req.params.motorId, work_id: req.body.work_id || null, uploaded_by: req.user.id,
        file_name: file.filename, original_name: file.originalname, file_path: file.path,
        file_type: getFileType(file.mimetype), mime_type: file.mimetype, file_size: file.size,
        caption: req.body.caption || null,
      });
      records.push(r);
    }
    await logActivity(req.user.id, 'media', motor.id, 'uploaded', `${records.length} archivo(s)`);
    res.status(201).json({ success: true, message: `${records.length} archivo(s) subido(s).`, data: { media: records } });
  } catch (error) { next(error); }
}

async function remove(req, res, next) {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) return res.status(404).json({ success: false, message: 'Archivo no encontrado.' });
    try { const fp = path.resolve(media.file_path); if (fs.existsSync(fp)) fs.unlinkSync(fp); } catch (e) { console.error('⚠️', e.message); }
    await logActivity(req.user.id, 'media', media.motor_id, 'deleted', media.original_name);
    await media.destroy();
    res.json({ success: true, message: 'Archivo eliminado.' });
  } catch (error) { next(error); }
}

module.exports = { getByMotor, upload, remove };
