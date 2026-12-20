import DuckyRadio from "#lib/DuckyRadio.ts"

export const GET = async ({params}) => {
  const radio = new DuckyRadio();
  return Response.json(await radio.getTrackFromHistoryById(params.trackId));
}
