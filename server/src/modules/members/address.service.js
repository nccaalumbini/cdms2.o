import { addressRepository } from './address.repository.js';
import { memberRepository } from './member.repository.js';
import { NotFoundError } from '../../shared/errors/AppError.js';

function toAddressDto(row) {
  return {
    id: row.id,
    addressType: row.address_type,
    provinceId: row.province_id,
    districtId: row.district_id,
    localGovernmentId: row.local_government_id,
    wardId: row.ward_id,
    tole: row.tole,
    isCurrent: !!row.is_current,
    validFrom: row.valid_from,
    validTo: row.valid_to,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function requireMember(publicId) {
  const member = await memberRepository.findByPublicId(publicId);
  if (!member) throw new NotFoundError('Member not found.');
  return member;
}

async function requireAddress(memberId, addressId) {
  const address = await addressRepository.findById(addressId);
  if (!address || address.member_id !== memberId) throw new NotFoundError('Address not found.');
  return address;
}

export const addressService = {
  async list(publicId) {
    const member = await requireMember(publicId);
    const rows = await addressRepository.listForMember(member.id);
    return rows.map(toAddressDto);
  },

  async create(publicId, payload) {
    const member = await requireMember(publicId);
    const id = await addressRepository.create(member.id, payload);
    return toAddressDto(await addressRepository.findById(id));
  },

  async update(publicId, addressId, payload) {
    const member = await requireMember(publicId);
    await requireAddress(member.id, addressId);
    await addressRepository.update(addressId, payload);
    return toAddressDto(await addressRepository.findById(addressId));
  },

  async remove(publicId, addressId) {
    const member = await requireMember(publicId);
    await requireAddress(member.id, addressId);
    await addressRepository.remove(addressId);
  },
};
