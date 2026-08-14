import { addressService } from './address.service.js';
import { sendSuccess } from '../../utils/response.js';

export const addressController = {
  async list(req, res) {
    const rows = await addressService.list(req.params.publicId);
    sendSuccess(res, rows);
  },

  async create(req, res) {
    const row = await addressService.create(req.params.publicId, req.body);
    sendSuccess(res, row, { status: 201 });
  },

  async update(req, res) {
    const row = await addressService.update(req.params.publicId, req.params.addressId, req.body);
    sendSuccess(res, row);
  },

  async remove(req, res) {
    await addressService.remove(req.params.publicId, req.params.addressId);
    res.status(204).end();
  },
};
